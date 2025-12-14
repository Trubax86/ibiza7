import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  CreditCard, 
  Users, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Settings,
  Instagram,
  Facebook,
  Info,
  X,
  Bike,
  UtensilsCrossed,
  Building2,
  Shield,
  Car,
  Anchor,
  Menu,
  Globe,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, onSnapshot } from 'firebase/firestore';

interface WelcomePageProps {
  onContinue: () => void;
}

interface SocialLinks {
  instagram: string;
  facebook: string;
  twitter: string;
  tiktok: string;
  youtube: string;
  linkedin: string;
  website: string;
}

interface MacroCategories {
  restaurants: boolean;
  services: boolean;
  rentals: boolean;
}

const WelcomePage: React.FC<WelcomePageProps> = ({ onContinue }) => {
  const { t } = useLanguage();
  const [showInfoSlides, setShowInfoSlides] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [descSlideIndex, setDescSlideIndex] = useState(0);
  const [socialLinks, setSocialLinks] = useState<SocialLinks>({
    instagram: '',
    facebook: '',
    twitter: '',
    tiktok: '',
    youtube: '',
    linkedin: '',
    website: '',
  });
  const [macroCategories, setMacroCategories] = useState<MacroCategories>({
    restaurants: true,
    services: true,
    rentals: true,
  });

  // Load platform settings
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const app = getApp();
        const db = getFirestore(app);
        
        // Load social links
        const socialDoc = await getDoc(doc(db, 'platformSettings', 'socialLinks'));
        if (socialDoc.exists()) {
          const data = socialDoc.data();
          setSocialLinks({
            instagram: data.instagram || '',
            facebook: data.facebook || '',
            twitter: data.twitter || '',
            tiktok: data.tiktok || '',
            youtube: data.youtube || '',
            linkedin: data.linkedin || '',
            website: data.website || '',
          });
        }
        
        // Load macro categories
        const categoriesDoc = await getDoc(doc(db, 'platformSettings', 'macroCategories'));
        if (categoriesDoc.exists()) {
          const data = categoriesDoc.data();
          setMacroCategories({
            restaurants: data.restaurants !== false,
            services: data.services !== false,
            rentals: data.rentals !== false,
          });
        }
      } catch (error) {
        console.error('Error loading platform settings:', error);
      }
    };

    loadSettings();

    // Real-time listener for macro categories
    let unsubscribe: (() => void) | null = null;
    try {
      const app = getApp();
      const db = getFirestore(app);
      unsubscribe = onSnapshot(doc(db, 'platformSettings', 'macroCategories'), (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          setMacroCategories({
            restaurants: data.restaurants !== false,
            services: data.services !== false,
            rentals: data.rentals !== false,
          });
        }
      });
    } catch (error) {
      console.error('Error setting up listener:', error);
    }

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Build slides based on visible macro categories
  const allSlides = [
    {
      id: 1,
      category: 'restaurants',
      title: t.welcome.slideForYou,
      subtitle: t.welcome.slideForYouSubtitle,
      description: t.welcome.slideForYouDesc,
      features: [
        { icon: UtensilsCrossed, label: t.welcome.featureFoodDelivery, color: 'text-amber-400' },
        { icon: Car, label: t.welcome.featureCarRental, color: 'text-gray-300' },
        { icon: Anchor, label: t.welcome.featureBoatRental, color: 'text-gray-400' },
      ],
    },
    {
      id: 2,
      category: 'services',
      title: t.welcome.slideWorkWithUs,
      subtitle: t.welcome.slideWorkWithUsSubtitle,
      description: t.welcome.slideWorkWithUsDesc,
      features: [
        { icon: Wrench, label: t.welcome.featureProServices, color: 'text-amber-400' },
        { icon: Bike, label: t.welcome.featureBecomeRider, color: 'text-gray-300' },
        { icon: Building2, label: t.welcome.featureRentProperty, color: 'text-gray-400' },
      ],
    },
    {
      id: 3,
      category: 'rentals',
      title: t.welcome.slideAccount,
      subtitle: t.welcome.slideAccountSubtitle,
      description: t.welcome.slideAccountDesc,
      features: [
        { icon: Users, label: t.welcome.featureUserProfile, color: 'text-amber-400' },
        { icon: Settings, label: t.welcome.featureSettings, color: 'text-gray-300' },
        { icon: CreditCard, label: t.welcome.featurePayments, color: 'text-gray-400' },
        { icon: Shield, label: t.welcome.featureSecurity, color: 'text-gray-500' },
      ],
    },
  ];

  // Filter slides based on visible macro categories
  const slides = allSlides.filter(slide => {
    if (slide.category === 'restaurants') return macroCategories.restaurants;
    if (slide.category === 'services') return macroCategories.services;
    if (slide.category === 'rentals') return macroCategories.rentals;
    return true;
  });

  // Initial animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // Description slides rotation (every 5 seconds)
  const descriptionSlides = [
    t.welcome.descSlide1 || 'We are a high-end company dedicated to supporting you in your day-to-day life. Our services range from food and drink delivery to storage solutions, home car washing, plumbing, electrical work, and much more.',
    t.welcome.descSlide2 || 'We provide practical solutions to everyday problems, with services that go far beyond the basics to ensure all your needs are fully met.',
    t.welcome.descSlide3 || 'Our highly skilled professionals add real value to your life by taking care of essential and time-consuming tasks, giving you back your most valuable asset: time.',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setDescSlideIndex((prev) => (prev + 1) % descriptionSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [descriptionSlides.length]);

  const nextSlide = () => {
    if (isAnimating || slides.length === 0) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const prevSlide = () => {
    if (isAnimating || slides.length === 0) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentSlide) return;
    setIsAnimating(true);
    setCurrentSlide(index);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const slide = slides[currentSlide] || slides[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black relative overflow-hidden">
      {/* Superlux background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-gray-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-400/5 rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Header with hamburger menu */}
        <header className="p-4 flex justify-between items-center">
          <div className="w-10" /> {/* Spacer */}
          
          {/* Hamburger Menu Button */}
          <button 
            onClick={() => setShowMenu(true)}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors border border-amber-500/30"
          >
            <Menu className="w-5 h-5 text-amber-400" />
          </button>
        </header>

        {/* Logo Section - Superlux style */}
        <div className={`flex-1 flex flex-col items-center justify-center px-6 transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-10'}`}>
          <div className="relative mb-8">
            {/* Gold glow effect */}
            <div 
              className="absolute inset-0 rounded-full blur-3xl animate-pulse scale-150" 
              style={{ 
                background: 'radial-gradient(ellipse at center, rgba(251,191,36,0.3) 0%, rgba(251,191,36,0.1) 40%, transparent 70%)',
              }} 
            />
            <img 
              src="/WELLCOME.png" 
              alt="Ibiza At Your Service" 
              className={`relative w-56 h-56 md:w-72 md:h-72 object-contain drop-shadow-2xl transition-all duration-700 ${logoLoaded ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}
              onLoad={() => setLogoLoaded(true)}
            />
          </div>

          {/* Tagline */}
          <div className="text-center max-w-md">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 tracking-tight">
              IBIZA AT YOUR SERVICE
            </h1>
            <div className="h-px w-32 mx-auto bg-gradient-to-r from-transparent via-amber-500 to-transparent mb-4" />
            <p className="text-gray-400 text-lg font-light tracking-wide">
              NO QUESTIONS, ONLY SOLUTIONS
            </p>
          </div>

          {/* Description Slides */}
          <div className="mt-3 w-full max-w-4xl mx-auto px-6">
            <div className="relative h-28 md:h-16 overflow-hidden">
              {descriptionSlides.map((slide, index) => (
                <p
                  key={index}
                  className={`absolute inset-0 text-center text-gray-300 text-base md:text-lg leading-relaxed transition-all duration-700 ${
                    index === descSlideIndex 
                      ? 'opacity-100 translate-y-0' 
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  {slide}
                </p>
              ))}
            </div>
            {/* Slide indicators */}
            <div className="flex justify-center gap-2 mt-4">
              {descriptionSlides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setDescSlideIndex(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === descSlideIndex 
                      ? 'w-6 bg-amber-500' 
                      : 'w-1.5 bg-gray-600 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className={`flex-shrink-0 px-6 pb-8 transition-all duration-700 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          {/* Start Button - Superlux style */}
          <button
            onClick={onContinue}
            className="w-full max-w-md mx-auto block bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-gray-900 py-4 px-8 rounded-2xl font-bold text-lg shadow-xl hover:shadow-amber-500/25 transform hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-3"
          >
            {t.welcome.startNow}
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Version info */}
          <p className="text-center text-gray-600 text-xs mt-4">
            v1.0.0
          </p>
        </div>

        {/* Info FAB - Bottom right */}
        {slides.length > 0 && (
          <button
            onClick={() => setShowInfoSlides(true)}
            className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-br from-gray-700 to-gray-800 rounded-full shadow-lg flex items-center justify-center border border-amber-500/30 hover:border-amber-500/60 transition-all hover:scale-110 z-20"
          >
            <Info className="w-6 h-6 text-amber-400" />
          </button>
        )}
      </div>

      {/* Social Menu Drawer */}
      {showMenu && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMenu(false)}
          />
          <div className="relative w-80 max-w-full bg-gradient-to-b from-gray-900 to-gray-800 h-full shadow-2xl animate-slideInRight border-l border-amber-500/20">
            <div className="p-6">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-white">{t.welcome.infoFollowUs || 'Follow Us'}</h3>
                <button 
                  onClick={() => setShowMenu(false)}
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-3">
                {socialLinks.instagram && (
                  <a 
                    href={socialLinks.instagram}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                      <Instagram className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-medium">Instagram</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}
                
                {socialLinks.facebook && (
                  <a 
                    href={socialLinks.facebook}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                      <Facebook className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-medium">Facebook</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {socialLinks.tiktok && (
                  <a 
                    href={socialLinks.tiktok}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center border border-white/20">
                      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                      </svg>
                    </div>
                    <span className="text-white font-medium">TikTok</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {socialLinks.twitter && (
                  <a 
                    href={socialLinks.twitter}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
                      <X className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-medium">X / Twitter</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {socialLinks.youtube && (
                  <a 
                    href={socialLinks.youtube}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                      </svg>
                    </div>
                    <span className="text-white font-medium">YouTube</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {socialLinks.linkedin && (
                  <a 
                    href={socialLinks.linkedin}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </div>
                    <span className="text-white font-medium">LinkedIn</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {socialLinks.website && (
                  <a 
                    href={socialLinks.website}
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                      <Globe className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-white font-medium">Website</span>
                    <ExternalLink className="w-4 h-4 text-gray-500 ml-auto" />
                  </a>
                )}

                {!Object.values(socialLinks).some(link => link && link.trim() !== '') && (
                  <p className="text-gray-500 text-center py-8">
                    {t.welcome.noSocialLinks || 'No social links configured'}
                  </p>
                )}
              </div>

              {/* Contact info */}
              <div className="mt-8 pt-6 border-t border-white/10">
                <h4 className="text-sm font-semibold text-gray-400 mb-4">{t.welcome.infoContacts || 'Contacts'}</h4>
                <p className="text-gray-500 text-sm">📧 info@ibizaatyourservice.com</p>
                <p className="text-gray-500 text-sm">📍 Ibiza, Balearic Islands, Spain</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Slides Dialog */}
      {showInfoSlides && slides.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-gradient-to-b from-gray-900 to-gray-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-500/20 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">{t.welcome.infoTitle || 'Discover'}</h3>
              <button 
                onClick={() => setShowInfoSlides(false)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Slide content */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 bg-amber-500/20 px-4 py-2 rounded-full mb-4">
                <span className="text-amber-400 text-sm font-medium">{slide?.title}</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{slide?.subtitle}</h2>
              <p className="text-gray-400 mb-6">{slide?.description}</p>

              {/* Features */}
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3">
                {slide?.features.map((feature, index) => (
                  <div 
                    key={index}
                    className="bg-white/5 rounded-xl p-4 border border-white/10"
                  >
                    <div className="w-10 h-10 mb-2 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg flex items-center justify-center border border-amber-500/30">
                      <feature.icon className={`w-5 h-5 ${feature.color}`} />
                    </div>
                    <span className="text-white text-sm">{feature.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Slide navigation */}
            {slides.length > 1 && (
              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={prevSlide}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>

                <div className="flex gap-2">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => goToSlide(index)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        index === currentSlide 
                          ? 'w-6 bg-amber-500' 
                          : 'w-2 bg-white/30 hover:bg-white/50'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={nextSlide}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default WelcomePage;
