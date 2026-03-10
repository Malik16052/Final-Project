using Microsoft.EntityFrameworkCore;
using RTXP.Application.Abstractions.Services;
using RTXP.Application.DTOs.Common;
using RTXP.Application.DTOs.Search;
using RTXP.Domain.Entities;
using RTXP.Infrastructure.Persistence;
using System.Text.RegularExpressions;

namespace RTXP.Infrastructure.Services.Search;

/// <summary>
/// Search service implementation with BM25 algorithm for full-text search
/// </summary>
public class SearchService : ISearchService
{
    private readonly AppDbContext _context;
    private const double K1 = 1.5; // BM25 parameter - term frequency saturation
    private const double B = 0.75; // BM25 parameter - length normalization

    private record SearchableDocument(string Title, string Content, string Excerpt, string AuthorName);

    public SearchService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SearchResponse> SearchAsync(SearchRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Query))
        {
            return new SearchResponse(
                new PagedResult<SearchResultItem>(Array.Empty<SearchResultItem>(), 0, request.Page, request.PageSize),
                request.Query,
                0
            );
        }

        var allResults = new List<(SearchResultItem Item, double Score)>();

        // Search in Articles
        if (request.SearchInArticles)
        {
            var articleResults = await SearchArticlesAsync(request, ct);
            allResults.AddRange(articleResults);
        }

        // Search in News
        if (request.SearchInNews)
        {
            var newsResults = await SearchNewsAsync(request, ct);
            allResults.AddRange(newsResults);
        }

        // Search in Lessons
        if (request.SearchInLessons)
        {
            var lessonResults = await SearchLessonsAsync(request, ct);
            allResults.AddRange(lessonResults);
        }

        // Sort by relevance score (descending)
        var sortedResults = allResults
            .OrderByDescending(r => r.Score)
            .ThenByDescending(r => r.Item.CreatedAt)
            .Select(r => r.Item)
            .ToList();

        var total = sortedResults.Count;
        var paginatedResults = sortedResults
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        return new SearchResponse(
            new PagedResult<SearchResultItem>(paginatedResults, total, request.Page, request.PageSize),
            request.Query,
            total
        );
    }

    private async Task<List<(SearchResultItem Item, double Score)>> SearchArticlesAsync(
        SearchRequest request, 
        CancellationToken ct)
    {
        var query = _context.Articles
            .Include(a => a.Author)
            .Where(a => a.DeletedAt == null && a.IsPublished);

        // Apply filters
        if (!string.IsNullOrWhiteSpace(request.Title))
        {
            query = query.Where(a => a.Title.Contains(request.Title));
        }

        if (!string.IsNullOrWhiteSpace(request.AuthorName))
        {
            query = query.Where(a => a.Author != null && a.Author.FullName.Contains(request.AuthorName));
        }

        if (request.FromDate.HasValue)
        {
            query = query.Where(a => a.CreatedAt >= request.FromDate.Value);
        }

        if (request.ToDate.HasValue)
        {
            query = query.Where(a => a.CreatedAt <= request.ToDate.Value);
        }

        var articles = await query.ToListAsync(ct);

        // Calculate BM25 scores
        var searchTerms = Tokenize(request.Query);
        var allDocuments = articles.Select(a => new SearchableDocument(
            Title: a.Title ?? "",
            Content: a.Content ?? "",
            Excerpt: a.Excerpt ?? "",
            AuthorName: a.Author?.FullName ?? ""
        )).ToList();

        var avgDocLength = allDocuments.Any() 
            ? allDocuments.Average(d => d.Title.Length + d.Content.Length + d.Excerpt.Length) 
            : 1.0;

        var results = new List<(SearchResultItem Item, double Score)>();

        foreach (var article in articles)
        {
            var doc = new SearchableDocument(
                Title: article.Title ?? "",
                Content: article.Content ?? "",
                Excerpt: article.Excerpt ?? "",
                AuthorName: article.Author?.FullName ?? ""
            );

            var docLength = doc.Title.Length + doc.Content.Length + doc.Excerpt.Length;
            var score = CalculateBM25Score(searchTerms, doc, allDocuments.Count, avgDocLength, docLength);

            // Boost score if title matches
            if (doc.Title.Contains(request.Query, StringComparison.OrdinalIgnoreCase))
            {
                score *= 2.0;
            }

            // Boost score if author matches
            if (!string.IsNullOrWhiteSpace(request.AuthorName) && 
                doc.AuthorName.Contains(request.AuthorName, StringComparison.OrdinalIgnoreCase))
            {
                score *= 1.5;
            }

            if (score > 0)
            {
                results.Add((
                    new SearchResultItem(
                        article.Id,
                        article.Title,
                        article.Slug,
                        article.Excerpt,
                        article.ImageUrl,
                        "Article",
                        article.Author?.FullName ?? "Unknown",
                        article.CreatedAt,
                        article.PublishedAt,
                        score
                    ),
                    score
                ));
            }
        }

        return results;
    }

    private async Task<List<(SearchResultItem Item, double Score)>> SearchNewsAsync(
        SearchRequest request, 
        CancellationToken ct)
    {
        var query = _context.News
            .Include(n => n.Author)
            .Where(n => n.DeletedAt == null && n.IsPublished);

        // Apply filters
        if (!string.IsNullOrWhiteSpace(request.Title))
        {
            query = query.Where(n => n.Title.Contains(request.Title));
        }

        if (!string.IsNullOrWhiteSpace(request.AuthorName))
        {
            query = query.Where(n => n.Author != null && n.Author.FullName.Contains(request.AuthorName));
        }

        if (request.FromDate.HasValue)
        {
            query = query.Where(n => n.CreatedAt >= request.FromDate.Value);
        }

        if (request.ToDate.HasValue)
        {
            query = query.Where(n => n.CreatedAt <= request.ToDate.Value);
        }

        var newsItems = await query.ToListAsync(ct);

        // Calculate BM25 scores
        var searchTerms = Tokenize(request.Query);
        var allDocuments = newsItems.Select(n => new SearchableDocument(
            Title: n.Title ?? "",
            Content: n.Content ?? "",
            Excerpt: n.Excerpt ?? "",
            AuthorName: n.Author?.FullName ?? ""
        )).ToList();

        var avgDocLength = allDocuments.Any() 
            ? allDocuments.Average(d => d.Title.Length + d.Content.Length + d.Excerpt.Length) 
            : 1.0;

        var results = new List<(SearchResultItem Item, double Score)>();

        foreach (var news in newsItems)
        {
            var doc = new SearchableDocument(
                Title: news.Title ?? "",
                Content: news.Content ?? "",
                Excerpt: news.Excerpt ?? "",
                AuthorName: news.Author?.FullName ?? ""
            );

            var docLength = doc.Title.Length + doc.Content.Length + doc.Excerpt.Length;
            var score = CalculateBM25Score(searchTerms, doc, allDocuments.Count, avgDocLength, docLength);

            // Boost score if title matches
            if (doc.Title.Contains(request.Query, StringComparison.OrdinalIgnoreCase))
            {
                score *= 2.0;
            }

            // Boost score if author matches
            if (!string.IsNullOrWhiteSpace(request.AuthorName) && 
                !string.IsNullOrWhiteSpace(doc.AuthorName) &&
                doc.AuthorName.Contains(request.AuthorName, StringComparison.OrdinalIgnoreCase))
            {
                score *= 1.5;
            }

            if (score > 0)
            {
                results.Add((
                    new SearchResultItem(
                        news.Id,
                        news.Title,
                        news.Slug,
                        news.Excerpt,
                        news.ImageUrl,
                        "News",
                        news.Author?.FullName ?? "Unknown",
                        news.CreatedAt,
                        news.PublishedAt,
                        score
                    ),
                    score
                ));
            }
        }

        return results;
    }

    private async Task<List<(SearchResultItem Item, double Score)>> SearchLessonsAsync(
        SearchRequest request, 
        CancellationToken ct)
    {
        var query = _context.LessonMaterials
            .Include(l => l.User)
            .Where(l => l.DeletedAt == null && l.IsPublished);

        // Apply filters
        if (!string.IsNullOrWhiteSpace(request.Title))
        {
            query = query.Where(l => l.Title.Contains(request.Title));
        }

        if (!string.IsNullOrWhiteSpace(request.AuthorName))
        {
            query = query.Where(l => l.User != null && l.User.FullName.Contains(request.AuthorName));
        }

        if (request.FromDate.HasValue)
        {
            query = query.Where(l => l.CreatedAt >= request.FromDate.Value);
        }

        if (request.ToDate.HasValue)
        {
            query = query.Where(l => l.CreatedAt <= request.ToDate.Value);
        }

        var lessons = await query.ToListAsync(ct);

        // Calculate BM25 scores
        var searchTerms = Tokenize(request.Query);
        var allDocuments = lessons.Select(l => new SearchableDocument(
            Title: l.Title ?? "",
            Content: l.Content ?? l.Description ?? "",
            Excerpt: l.Description ?? "",
            AuthorName: l.User?.FullName ?? ""
        )).ToList();

        var avgDocLength = allDocuments.Any() 
            ? allDocuments.Average(d => d.Title.Length + d.Content.Length + d.Excerpt.Length) 
            : 1.0;

        var results = new List<(SearchResultItem Item, double Score)>();

        foreach (var lesson in lessons)
        {
            var doc = new SearchableDocument(
                Title: lesson.Title ?? "",
                Content: lesson.Content ?? lesson.Description ?? "",
                Excerpt: lesson.Description ?? "",
                AuthorName: lesson.User?.FullName ?? ""
            );

            var docLength = doc.Title.Length + doc.Content.Length + doc.Excerpt.Length;
            var score = CalculateBM25Score(searchTerms, doc, allDocuments.Count, avgDocLength, docLength);

            // Boost score if title matches
            if (doc.Title.Contains(request.Query, StringComparison.OrdinalIgnoreCase))
            {
                score *= 2.0;
            }

            // Boost score if author matches
            if (!string.IsNullOrWhiteSpace(request.AuthorName) && 
                !string.IsNullOrWhiteSpace(doc.AuthorName) &&
                doc.AuthorName.Contains(request.AuthorName, StringComparison.OrdinalIgnoreCase))
            {
                score *= 1.5;
            }

            if (score > 0)
            {
                results.Add((
                    new SearchResultItem(
                        lesson.Id,
                        lesson.Title,
                        lesson.Slug,
                        lesson.Description,
                        lesson.ImageUrl,
                        "Lesson",
                        lesson.User?.FullName ?? "Unknown",
                        lesson.CreatedAt,
                        lesson.PublishedAt,
                        score
                    ),
                    score
                ));
            }
        }

        return results;
    }

    /// <summary>
    /// Tokenizes the search query into terms
    /// </summary>
    private List<string> Tokenize(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
            return new List<string>();

        // Remove special characters and split by whitespace
        var cleaned = Regex.Replace(text.ToLowerInvariant(), @"[^\w\s]", " ");
        return cleaned
            .Split(new[] { ' ', '\t', '\n', '\r' }, StringSplitOptions.RemoveEmptyEntries)
            .Where(t => t.Length > 2) // Filter out very short terms
            .Distinct()
            .ToList();
    }

    /// <summary>
    /// Calculates BM25 relevance score for a document
    /// </summary>
    private double CalculateBM25Score(
        List<string> searchTerms,
        SearchableDocument document,
        int totalDocuments,
        double avgDocLength,
        int docLength)
    {
        if (totalDocuments == 0 || searchTerms.Count == 0)
            return 0.0;

        double score = 0.0;
        var fullText = $"{document.Title} {document.Content} {document.Excerpt}".ToLowerInvariant();

        foreach (var term in searchTerms)
        {
            // Count term frequency in document
            var termFreq = CountOccurrences(fullText, term);

            if (termFreq == 0)
                continue;

            // Count documents containing the term
            var docFreq = 1; // Simplified - in real implementation, this should be pre-calculated
            var idf = Math.Log((totalDocuments - docFreq + 0.5) / (docFreq + 0.5) + 1.0);

            // BM25 formula
            var numerator = termFreq * (K1 + 1);
            var denominator = termFreq + K1 * (1 - B + B * (docLength / avgDocLength));
            var termScore = idf * (numerator / denominator);

            score += termScore;
        }

        return score;
    }

    /// <summary>
    /// Counts occurrences of a term in text (case-insensitive)
    /// </summary>
    private int CountOccurrences(string text, string term)
    {
        if (string.IsNullOrEmpty(text) || string.IsNullOrEmpty(term))
            return 0;

        int count = 0;
        int index = 0;
        while ((index = text.IndexOf(term, index, StringComparison.OrdinalIgnoreCase)) != -1)
        {
            count++;
            index += term.Length;
        }
        return count;
    }
}

