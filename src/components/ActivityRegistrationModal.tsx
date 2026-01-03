import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';

interface ActivityRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  activityName: string;
  activityId?: string;
}

const countryCodes = [
  { code: '+237', country: 'Cameroun' },
  { code: '+33', country: 'France' },
  { code: '+1', country: 'USA/Canada' },
  { code: '+32', country: 'Belgique' },
  { code: '+41', country: 'Suisse' },
  { code: '+225', country: 'Côte d\'Ivoire' },
  { code: '+221', country: 'Sénégal' },
];

const ActivityRegistrationModal = ({ isOpen, onClose, activityName, activityId }: ActivityRegistrationModalProps) => {
  const { user } = useAuth();
  const [phoneCountryCode, setPhoneCountryCode] = useState('+237');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Vous devez être connecté pour vous inscrire');
      return;
    }

    if (!phoneNumber.trim()) {
      toast.error('Veuillez entrer votre numéro de téléphone');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('activity_registrations')
        .insert({
          user_id: user.id,
          activity_name: activityName,
          phone_country_code: phoneCountryCode,
          phone_number: phoneNumber.trim()
        });

      if (error) {
        if (error.code === '23505') {
          toast.error('Vous êtes déjà inscrit à cette activité');
        } else {
          throw error;
        }
      } else {
        toast.success(`Inscription réussie à "${activityName}" !`);
        onClose();
        setPhoneNumber('');
      }
    } catch (error) {
      console.error('Erreur inscription:', error);
      toast.error('Erreur lors de l\'inscription. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>S'inscrire à l'activité</DialogTitle>
        </DialogHeader>
        
        <div className="mb-4">
          <p className="text-muted-foreground">
            Vous vous inscrivez à : <strong className="text-primary">{activityName}</strong>
          </p>
        </div>

        {!user ? (
          <div className="text-center py-4">
            <p className="text-muted-foreground mb-4">
              Vous devez être connecté pour vous inscrire à une activité.
            </p>
            <Button onClick={() => window.location.href = '/auth'}>
              Se connecter
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="phone">Numéro de téléphone</Label>
              <div className="flex gap-2 mt-1">
                <Select value={phoneCountryCode} onValueChange={setPhoneCountryCode}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {countryCodes.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.code} {country.country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="6XXXXXXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="flex-1"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Nous vous contacterons sur ce numéro pour les détails de l'activité
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Inscription...' : 'Confirmer l\'inscription'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ActivityRegistrationModal;