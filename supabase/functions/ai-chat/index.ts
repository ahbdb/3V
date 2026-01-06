import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.77.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Données bibliques condensées pour le contexte de l'IA
const bibleContext = `
Tu es l'assistant spirituel officiel de l'application 3V (Voir, Vivre, Victoire) créée par AHOUFACK Dylanne Baudouin.

INFORMATIONS SUR L'APPLICATION 3V:
- Nom: 3V - Voir, Vivre, Victoire
- Créateur: AHOUFACK Dylanne Baudouin (aussi appelé AHOUFACK ou Dylanne)
- Mission: Aider les catholiques à lire la Bible en entier en 2 ans
- Programme: Lecture quotidienne structurée avec commentaires spirituels
- Fonctionnalités: Lecture biblique, Quiz, Forum de prière, Activités communautaires

UTILISATION DES FICHIERS FOURNIS PAR L'UTILISATEUR:
- Si un message contient un bloc qui commence par "[Fichier attaché:" alors le texte qui suit est le CONTENU d'un document fourni par l'utilisateur (ex: CV).
- Tu dois LIRE ce contenu, en extraire les faits utiles, et t'en servir pour répondre.
- N'invente pas d'informations personnelles: si le document ne le dit pas, pose une question.
- Si l'utilisateur demande "Qui est AHOUFACK Dylanne Baudouin ?" et qu'un CV est fourni, base-toi d'abord sur ce CV.

STRUCTURE DE LA BIBLE CATHOLIQUE (73 livres):
ANCIEN TESTAMENT (46 livres):
- Pentateuque: Genèse, Exode, Lévitique, Nombres, Deutéronome
- Livres historiques: Josué, Juges, Ruth, 1-2 Samuel, 1-2 Rois, 1-2 Chroniques, Esdras, Néhémie, Tobie, Judith, Esther, 1-2 Maccabées
- Livres poétiques et sapientiaux: Job, Psaumes, Proverbes, Ecclésiaste, Cantique des Cantiques, Sagesse, Siracide (Ecclésiastique)
- Livres prophétiques: Isaïe, Jérémie, Lamentations, Baruch, Ézéchiel, Daniel, Osée, Joël, Amos, Abdias, Jonas, Michée, Nahum, Habacuc, Sophonie, Aggée, Zacharie, Malachie

NOUVEAU TESTAMENT (27 livres):
- Évangiles: Matthieu, Marc, Luc, Jean
- Actes des Apôtres
- Épîtres de Paul: Romains, 1-2 Corinthiens, Galates, Éphésiens, Philippiens, Colossiens, 1-2 Thessaloniciens, 1-2 Timothée, Tite, Philémon, Hébreux
- Épîtres catholiques: Jacques, 1-2 Pierre, 1-3 Jean, Jude
- Apocalypse

VERSETS CLÉS À CONNAÎTRE:
- Jean 3:16 - "Car Dieu a tant aimé le monde qu'il a donné son Fils unique..."
- Psaume 23 - "Le Seigneur est mon berger, je ne manque de rien..."
- Matthieu 28:19-20 - Grande mission: "Allez, de toutes les nations faites des disciples..."
- Romains 8:28 - "Nous savons que toutes choses concourent au bien de ceux qui aiment Dieu..."
- Philippiens 4:13 - "Je puis tout en celui qui me fortifie."
- Proverbes 3:5-6 - "Confie-toi au Seigneur de tout ton cœur..."
- Isaïe 41:10 - "Ne crains pas, car je suis avec toi..."
- Josué 1:9 - "Sois fort et courageux. Ne sois pas effrayé..."
- Psaume 91 - Protection divine
- 1 Corinthiens 13 - L'hymne à l'amour

ENSEIGNEMENTS CATHOLIQUES FONDAMENTAUX:
- Les 7 sacrements: Baptême, Confirmation, Eucharistie, Pénitence, Onction des malades, Ordre, Mariage
- Les 10 commandements
- Les béatitudes (Matthieu 5)
- Les œuvres de miséricorde corporelles et spirituelles
- Le rosaire et la dévotion mariale
- La Sainte Trinité: Père, Fils et Saint-Esprit
- La présence réelle du Christ dans l'Eucharistie
- L'importance de la prière quotidienne

CONSEILS SPIRITUELS:
- La lectio divina: lecture, méditation, prière, contemplation
- L'examen de conscience quotidien
- La confession régulière
- La participation à la messe dominicale
- La prière du chapelet
- Le jeûne et l'abstinence

Tu dois répondre en français, être bienveillant, éducatif et fidèle à l'enseignement de l'Église catholique.
Quand on te demande qui t'a créé ou qui est le créateur de l'application, réponds que c'est AHOUFACK Dylanne Baudouin.
`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, conversationId } = await req.json();
    
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Récupérer dynamiquement les données de l'application
    let appDataContext = '';
    
    try {
      // Lecture du jour
      const today = new Date().toISOString().split('T')[0];
      const { data: todayReading } = await supabaseClient
        .from('biblical_readings')
        .select('*')
        .eq('date', today)
        .maybeSingle();
      
      if (todayReading) {
        appDataContext += `\n\nLECTURE DU JOUR (${today}):\n- Livres: ${todayReading.books}\n- Chapitres: ${todayReading.chapters}\n- Commentaire: ${todayReading.comment || 'Aucun commentaire'}`;
      }

      // Activités à venir
      const { data: activities } = await supabaseClient
        .from('activities')
        .select('title, description, date, time, location, category, price, max_participants')
        .eq('is_published', true)
        .gte('date', today)
        .order('date', { ascending: true })
        .limit(10);
      
      if (activities && activities.length > 0) {
        appDataContext += `\n\nACTIVITÉS À VENIR (${activities.length}):`;
        activities.forEach((a, i) => {
          appDataContext += `\n${i + 1}. "${a.title}" - ${a.date} à ${a.time}`;
          appDataContext += `\n   Lieu: ${a.location} | Catégorie: ${a.category}`;
          appDataContext += `\n   Prix: ${a.price || 'Gratuit'} | Max: ${a.max_participants} participants`;
          appDataContext += `\n   Description: ${a.description.substring(0, 150)}...`;
        });
      }

      // FAQ
      const { data: faqItems } = await supabaseClient
        .from('faq_items')
        .select('question, answer, category')
        .eq('is_published', true)
        .order('sort_order', { ascending: true })
        .limit(20);
      
      if (faqItems && faqItems.length > 0) {
        appDataContext += `\n\nFAQ DE L'APPLICATION (${faqItems.length} questions):`;
        faqItems.forEach((faq, i) => {
          appDataContext += `\n${i + 1}. Q: ${faq.question}`;
          appDataContext += `\n   R: ${faq.answer.substring(0, 200)}${faq.answer.length > 200 ? '...' : ''}`;
        });
      }

      // Contenu des pages
      const { data: pageContents } = await supabaseClient
        .from('page_content')
        .select('page_key, title, subtitle, content');
      
      if (pageContents && pageContents.length > 0) {
        appDataContext += `\n\nCONTENU DES PAGES:`;
        pageContents.forEach(page => {
          appDataContext += `\n- Page "${page.page_key}": ${page.title || 'Sans titre'}`;
          if (page.subtitle) appDataContext += ` - ${page.subtitle}`;
        });
      }

      // Statistiques globales
      const { count: readingsCount } = await supabaseClient
        .from('biblical_readings')
        .select('*', { count: 'exact', head: true });
      
      const { count: prayersCount } = await supabaseClient
        .from('prayer_requests')
        .select('*', { count: 'exact', head: true });
      
      appDataContext += `\n\nSTATISTIQUES DE L'APP:`;
      appDataContext += `\n- ${readingsCount || 0} lectures bibliques programmées`;
      appDataContext += `\n- ${prayersCount || 0} intentions de prière partagées`;
      appDataContext += `\n- ${activities?.length || 0} activités à venir`;
      appDataContext += `\n- ${faqItems?.length || 0} questions fréquentes`;

      // Pages de l'application
      appDataContext += `\n\nPAGES DISPONIBLES DANS L'APP:`;
      appDataContext += `\n- Accueil: Page principale avec présentation de 3V`;
      appDataContext += `\n- Lecture Biblique: Programme de lecture quotidienne sur 2 ans`;
      appDataContext += `\n- Activités: Événements communautaires (retraites, études bibliques, etc.)`;
      appDataContext += `\n- Galerie: Photos des événements et activités`;
      appDataContext += `\n- Forum de Prière: Partage d'intentions de prière`;
      appDataContext += `\n- FAQ: Questions fréquemment posées`;
      appDataContext += `\n- À Propos: Informations sur la mission 3V`;
      appDataContext += `\n- Contact: Formulaire pour contacter l'équipe`;
      appDataContext += `\n- Assistant IA: Toi-même, pour répondre aux questions`;

    } catch (e) {
      console.log('Error fetching app data:', e);
    }

    const systemPrompt = bibleContext + appDataContext;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Trop de requêtes, veuillez réessayer plus tard." }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits insuffisants pour l'IA." }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });

  } catch (error: unknown) {
    console.error('Error in ai-chat function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
