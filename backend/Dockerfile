# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy solution and project files
COPY ["RTXP.WebApi/RTXP.WebApi.csproj", "RTXP.WebApi/"]
COPY ["RTXP.Application/RTXP.Application.csproj", "RTXP.Application/"]
COPY ["RTXP.Domain/RTXP.Domain.csproj", "RTXP.Domain/"]
COPY ["RTXP.Infrastructure/RTXP.Infrastructure.csproj", "RTXP.Infrastructure/"]

# Restore dependencies
RUN dotnet restore "RTXP.WebApi/RTXP.WebApi.csproj"

# Copy everything else and build
COPY . .
WORKDIR "/src/RTXP.WebApi"
RUN dotnet build "RTXP.WebApi.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "RTXP.WebApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 5001

# Copy published app
COPY --from=publish /app/publish .

ENTRYPOINT ["dotnet", "RTXP.WebApi.dll"]

