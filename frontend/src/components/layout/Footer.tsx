import { BookOpen, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Youtube } from "lucide-react";
import { Link } from "react-router-dom";

const footerLinks = {
  platform: [
    { name: "Haqqımızda", href: "/about" },
    { name: "Əlaqə", href: "/contact" },
    { name: "FAQ", href: "/faq" },
    { name: "Qaydalar", href: "/terms" },
  ],
  content: [
    { name: "Xəbərlər", href: "/news" },
    { name: "Məqalələr", href: "/articles" },
    { name: "Dərs Materialları", href: "/courses" },
    { name: "Kateqoriyalar", href: "/categories" },
  ],
  support: [
    { name: "Yardım Mərkəzi", href: "/help" },
    { name: "Müəllif olmaq", href: "/become-author" },
    { name: "Reklam", href: "/advertise" },
    { name: "Gizlilik Siyasəti", href: "/privacy" },
  ],
};

const socialLinks = [
  { name: "Facebook", icon: Facebook, href: "#" },
  { name: "Twitter", icon: Twitter, href: "#" },
  { name: "LinkedIn", icon: Linkedin, href: "#" },
  { name: "YouTube", icon: Youtube, href: "#" },
];

export const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-foreground text-primary font-heading font-bold text-xl">
                R
              </div>
              <div>
                <span className="font-heading text-2xl font-bold">RTXP</span>
                <p className="text-sm text-primary-foreground/70">Rəqəmsal Tədris və Xəbər Platforması</p>
              </div>
            </Link>
            <p className="text-primary-foreground/80 mb-6 max-w-sm">
              Xəbərlər, elmi məqalələr və dərs materiallarının yerləşdirilməsi, 
              axtarılması və oxunması üçün müasir platforma.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
                  aria-label={social.name}
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Platforma</h3>
            <ul className="space-y-3">
              {footerLinks.platform.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Content Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Məzmun</h3>
            <ul className="space-y-3">
              {footerLinks.content.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Dəstək</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-12 pt-8 border-t border-primary-foreground/20">
          <div className="flex flex-wrap gap-6 justify-center md:justify-start text-sm text-primary-foreground/70">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span>info@rtxp.az</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>+994 12 000 00 00</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span>Bakı, Azərbaycan</span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-primary-foreground/20 text-center text-sm text-primary-foreground/60">
          <p>© 2026 RTXP - Bütün hüquqlar qorunur.</p>
        </div>
      </div>
    </footer>
  );
};