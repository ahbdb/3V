import { useNavigate } from 'react-router-dom';
import { useAdmin } from '@/hooks/useAdmin';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AdminLoadingSpinner from '@/components/admin/AdminLoadingSpinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Plus, Pencil, Trash2, Users } from 'lucide-react';

interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  location: string;
  max_participants: number;
  price: string;
  image_url: string | null;
  is_published: boolean;
}

interface Registration {
  id: string;
  activity_name: string;
  phone_country_code: string;
  phone_number: string;
  created_at: string;
  user_id: string;
}

const categories = [
  { value: 'conferences', label: 'Conférences' },
  { value: 'bien-etre', label: 'Bien-être' },
  { value: 'etudes', label: 'Études bibliques' },
  { value: 'projets', label: 'Projets communautaires' },
  { value: 'discussions', label: 'Groupes de discussion' },
  { value: 'creativite', label: 'Activités créatives' },
  { value: 'culturel', label: 'Événements culturels' }
];

const AdminActivities = () => {
  const navigate = useNavigate();
  const { isAdmin, loading } = useAdmin();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'conferences',
    date: '',
    time: '',
    location: '',
    max_participants: 50,
    price: 'Gratuit',
    image_url: '',
    is_published: true
  });

  useEffect(() => {
    if (!loading && !isAdmin) navigate('/');
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      loadActivities();
      loadRegistrations();
    }
  }, [isAdmin]);

  const loadActivities = async () => {
    const { data } = await supabase
      .from('activities')
      .select('*')
      .order('date', { ascending: true });
    if (data) setActivities(data);
  };

  const loadRegistrations = async () => {
    const { data } = await supabase
      .from('activity_registrations')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setRegistrations(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const activityData = {
      ...formData,
      image_url: formData.image_url || null
    };

    if (editingActivity) {
      const { error } = await supabase
        .from('activities')
        .update(activityData)
        .eq('id', editingActivity.id);
      if (error) {
        toast.error('Erreur lors de la modification');
      } else {
        toast.success('Activité modifiée');
      }
    } else {
      const { error } = await supabase
        .from('activities')
        .insert(activityData);
      if (error) {
        toast.error('Erreur lors de l\'ajout');
      } else {
        toast.success('Activité ajoutée');
      }
    }
    
    setIsDialogOpen(false);
    resetForm();
    loadActivities();
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setFormData({
      title: activity.title,
      description: activity.description,
      category: activity.category,
      date: activity.date,
      time: activity.time,
      location: activity.location,
      max_participants: activity.max_participants,
      price: activity.price,
      image_url: activity.image_url || '',
      is_published: activity.is_published
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cette activité ?')) {
      await supabase.from('activities').delete().eq('id', id);
      toast.success('Activité supprimée');
      loadActivities();
    }
  };

  const togglePublished = async (activity: Activity) => {
    await supabase
      .from('activities')
      .update({ is_published: !activity.is_published })
      .eq('id', activity.id);
    loadActivities();
  };

  const resetForm = () => {
    setEditingActivity(null);
    setFormData({
      title: '',
      description: '',
      category: 'conferences',
      date: '',
      time: '',
      location: '',
      max_participants: 50,
      price: 'Gratuit',
      image_url: '',
      is_published: true
    });
  };

  const getRegistrationCount = (activityTitle: string) => {
    return registrations.filter(r => r.activity_name === activityTitle).length;
  };

  if (loading) return <AdminLoadingSpinner />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container mx-auto px-4 py-8 pt-24">
        <Button variant="ghost" onClick={() => navigate('/admin')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Retour
        </Button>

        <h1 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <Calendar className="h-6 w-6" /> Gestion des Activités
        </h1>

        <Tabs defaultValue="activities">
          <TabsList className="mb-6">
            <TabsTrigger value="activities">Activités ({activities.length})</TabsTrigger>
            <TabsTrigger value="registrations">Inscriptions ({registrations.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="activities">
            <div className="flex justify-end mb-4">
              <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4 mr-2" /> Nouvelle activité</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingActivity ? 'Modifier' : 'Créer'} une activité</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label>Titre</Label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={4}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Catégorie</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Prix</Label>
                        <Input
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({...formData, date: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label>Heure</Label>
                        <Input
                          value={formData.time}
                          onChange={(e) => setFormData({...formData, time: e.target.value})}
                          placeholder="14h00"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Lieu</Label>
                        <Input
                          value={formData.location}
                          onChange={(e) => setFormData({...formData, location: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label>Participants max</Label>
                        <Input
                          type="number"
                          value={formData.max_participants}
                          onChange={(e) => setFormData({...formData, max_participants: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>URL de l'image (optionnel)</Label>
                      <Input
                        value={formData.image_url}
                        onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                        placeholder="https://..."
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_published}
                        onCheckedChange={(checked) => setFormData({...formData, is_published: checked})}
                      />
                      <Label>Publié</Label>
                    </div>
                    <Button type="submit" className="w-full">{editingActivity ? 'Modifier' : 'Créer'}</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Lieu</TableHead>
                      <TableHead>Inscrits</TableHead>
                      <TableHead>Publié</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activities.map((activity) => (
                      <TableRow key={activity.id}>
                        <TableCell className="font-medium">{activity.title}</TableCell>
                        <TableCell>{new Date(activity.date).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>{activity.location}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {getRegistrationCount(activity.title)}/{activity.max_participants}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Switch checked={activity.is_published} onCheckedChange={() => togglePublished(activity)} />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(activity)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(activity.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Activité</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Date d'inscription</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registrations.map((reg) => (
                      <TableRow key={reg.id}>
                        <TableCell className="font-medium">{reg.activity_name}</TableCell>
                        <TableCell>{reg.phone_country_code} {reg.phone_number}</TableCell>
                        <TableCell>{new Date(reg.created_at).toLocaleDateString('fr-FR')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default AdminActivities;