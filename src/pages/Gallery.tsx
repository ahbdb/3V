import { useState, useEffect } from 'react';
import Navigation from '@/components/Navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Filter, X, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import galleryRetreat from '@/assets/gallery-retreat.jpg';

interface GalleryImage {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  category: string;
}

const Gallery = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMedia, setSelectedMedia] = useState<GalleryImage | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', name: 'Tout' },
    { id: 'conferences', name: 'Conférences' },
    { id: 'retraites', name: 'Retraites' },
    { id: 'ateliers', name: 'Ateliers' },
    { id: 'communaute', name: 'Vie communautaire' },
    { id: 'projets', name: 'Projets' },
    { id: 'general', name: 'Général' }
  ];

  useEffect(() => {
    loadGallery();
  }, []);

  const loadGallery = async () => {
    const { data } = await supabase
      .from('gallery_images')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });
    
    if (data && data.length > 0) {
      setGalleryItems(data);
    } else {
      // Données par défaut si pas d'images dans la base
      setGalleryItems([
        {
          id: 'default-1',
          title: 'Retraite spirituelle',
          description: 'Moments de partage et de prière communautaire.',
          image_url: galleryRetreat,
          category: 'retraites'
        }
      ]);
    }
    setLoading(false);
  };

  const filteredItems = selectedCategory === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === selectedCategory);

  const openModal = (item: GalleryImage) => {
    setSelectedMedia(item);
  };

  const closeModal = () => {
    setSelectedMedia(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="pt-16 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="pt-16">
        {/* Hero Section */}
        <section className="py-8 bg-gradient-subtle">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-4xl mx-auto">
              <h1 className="text-4xl md:text-6xl font-playfair font-bold text-primary mb-4">
                Notre Galerie
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Revivez nos moments de partage, de prière et de croissance spirituelle
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="py-6 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-wrap gap-3 justify-center mb-8">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    onClick={() => setSelectedCategory(category.id)}
                    className="flex items-center space-x-2"
                  >
                    <Filter className="w-4 h-4" />
                    <span>{category.name}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="py-6">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredItems.map((item) => (
                  <div 
                    key={item.id} 
                    className="bg-card/50 backdrop-blur-sm rounded-2xl overflow-hidden shadow-subtle border border-border/50 hover:shadow-elegant transition-all duration-300 group cursor-pointer animate-fade-in-up"
                    onClick={() => openModal(item)}
                  >
                    <div className="relative aspect-square overflow-hidden">
                      <img 
                        src={item.image_url} 
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <h3 className="text-lg font-playfair font-semibold text-white">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-sm text-white/80 line-clamp-2 mt-1">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="absolute top-3 right-3">
                        <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm capitalize">
                          {item.category}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {filteredItems.length === 0 && (
                <div className="text-center py-16">
                  <ImageIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-playfair font-semibold text-primary mb-2">
                    Aucune image trouvée
                  </h3>
                  <p className="text-muted-foreground">
                    Essayez de sélectionner une autre catégorie
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Modal */}
        {selectedMedia && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={closeModal}>
            <div className="max-w-4xl max-h-[90vh] w-full bg-card rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-4 right-4 z-10 bg-black/50 text-white hover:bg-black/70"
                  onClick={closeModal}
                >
                  <X className="w-4 h-4" />
                </Button>
                
                <img 
                  src={selectedMedia.image_url} 
                  alt={selectedMedia.title}
                  className="w-full max-h-[70vh] object-contain bg-black"
                />
              </div>
              
              <div className="p-6">
                <h3 className="text-2xl font-playfair font-bold text-primary mb-3">
                  {selectedMedia.title}
                </h3>
                
                {selectedMedia.description && (
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedMedia.description}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Gallery;