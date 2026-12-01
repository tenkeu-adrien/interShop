// scripts/seedEbooksAndCourses.ts
/**
 * Script pour générer uniquement des e-books et formations vidéo dans Firebase Firestore
 * 
 * Usage: npx tsx scripts/seedEbooksAndCourses.ts
 */

import { db } from '../lib/firebase/admin-config';

// Vérifier que Firebase est initialisé
if (!db) {
  console.error('\n❌ Firebase n\'est pas initialisé!');
  console.error('Assurez-vous que les variables d\'environnement Firebase sont configurées dans .env');
  console.error('Variables requises:');
  console.error('  - NEXT_PUBLIC_FIREBASE_API_KEY');
  console.error('  - NEXT_PUBLIC_FIREBASE_PROJECT_ID');
  console.error('  - NEXT_PUBLIC_FIREBASE_APP_ID\n');
  process.exit(1);
}

// Couleurs pour les logs
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function log(message: string, color: keyof typeof colors = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function getFournisseurIds(): Promise<string[]> {
  log('\n🔍 Recherche des fournisseurs existants...', 'blue');
  
  try {
    if (!db) {
      throw new Error('DB not initialized');
    }
    
    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('role', '==', 'fournisseur').limit(10).get();
    
    const ids = snapshot.docs.map(doc => doc.id);
    
    if (ids.length === 0) {
      log('⚠️  Aucun fournisseur trouvé. Utilisation d\'IDs génériques.', 'yellow');
      return ['fournisseur_1', 'fournisseur_2', 'fournisseur_3'];
    }
    
    log(`✓ ${ids.length} fournisseurs trouvés`, 'green');
    return ids;
  } catch (error) {
    log(`⚠️  Erreur lors de la recherche: ${error}. Utilisation d'IDs génériques.`, 'yellow');
    return ['fournisseur_1', 'fournisseur_2', 'fournisseur_3'];
  }
}

async function seedEbooks(count: number = 15, fournisseurIds: string[] = []) {
  log(`\n📚 Génération de ${count} e-books PAYANTS...`, 'blue');
  
  const ebookIds: string[] = [];
  
  const categories = ['Business', 'Technology', 'Marketing', 'Development', 'Design', 'Finance', 'Entrepreneurship'];
  const languages = ['fr', 'en'];
  const formats: Array<'pdf' | 'epub' | 'mobi'> = ['pdf', 'epub', 'mobi'];
  
  const titles = [
    'Le Guide Complet du Marketing Digital',
    'JavaScript: De Zéro à Expert',
    'L\'Art de la Négociation en Affaires',
    'Python pour la Data Science',
    'Design Thinking et Innovation',
    'Finance Personnelle: Investir Intelligemment',
    'React & Next.js: Applications Modernes',
    'Leadership et Gestion d\'Équipe',
    'E-commerce: Stratégies Gagnantes',
    'Blockchain et Cryptomonnaies',
    'UI/UX Design: Principes Essentiels',
    'Marketing sur les Réseaux Sociaux',
    'Intelligence Artificielle Expliquée',
    'Stratégies de Croissance pour Startups',
    'SEO et Content Marketing'
  ];
  
  for (let i = 0; i < Math.min(count, titles.length); i++) {
    try {
      const fournisseurId = fournisseurIds.length > 0
        ? fournisseurIds[Math.floor(Math.random() * fournisseurIds.length)]
        : `fournisseur_${i}`;
      
      const selectedFormats = formats.filter(() => Math.random() > 0.3);
      if (selectedFormats.length === 0) selectedFormats.push('pdf');
      
      const fileUrls: any = {};
      selectedFormats.forEach(format => {
        fileUrls[format] = `https://storage.example.com/ebooks/${i}/${format}`;
      });
      
      // Prix PAYANT entre $10 et $60
      const price = Math.floor(Math.random() * 50) + 10;
      
      const ebook = {
        fournisseurId,
        fournisseurName: `Éditeur Professionnel ${i + 1}`,
        fournisseurVerified: Math.random() > 0.3,
        title: titles[i],
        subtitle: `Guide pratique et complet pour ${new Date().getFullYear()}`,
        description: `Ce livre numérique offre une approche complète et pratique. Découvrez les meilleures stratégies, techniques et outils pour réussir. Basé sur des années d'expérience et des études de cas réels. Idéal pour débutants et professionnels souhaitant approfondir leurs connaissances.`,
        coverImageUrl: `https://picsum.photos/seed/ebook${i}/400/600`,
        author: `Expert ${i + 1}`,
        category: [categories[Math.floor(Math.random() * categories.length)], categories[Math.floor(Math.random() * categories.length)]].filter((v, i, a) => a.indexOf(v) === i),
        language: languages[Math.floor(Math.random() * languages.length)],
        pages: Math.floor(Math.random() * 300) + 150,
        publishDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        isbn: `978-${Math.floor(Math.random() * 10)}-${Math.floor(Math.random() * 900000) + 100000}-${Math.floor(Math.random() * 90) + 10}-${Math.floor(Math.random() * 10)}`,
        formats: selectedFormats,
        fileUrls,
        fileSize: Math.floor(Math.random() * 50) + 5,
        priceUSD: price,
        currency: 'USD',
        previewUrl: Math.random() > 0.4 ? `https://storage.example.com/ebooks/${i}/preview.pdf` : undefined,
        previewPages: Math.floor(Math.random() * 20) + 10,
        sales: Math.floor(Math.random() * 800) + 50,
        rating: (Math.random() * 1.5 + 3.5).toFixed(1),
        reviewCount: Math.floor(Math.random() * 150) + 10,
        views: Math.floor(Math.random() * 3000) + 200,
        isActive: true,
        isFeatured: Math.random() > 0.6,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await db!.collection('ebooks').add(ebook);
      ebookIds.push(docRef.id);
      
      log(`  ✓ E-book créé: "${ebook.title}" - $${ebook.priceUSD} - ${ebook.pages} pages`, 'green');
    } catch (error) {
      log(`  ✗ Erreur création e-book ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`\n✅ ${ebookIds.length} e-books créés avec succès!`, 'green');
  return ebookIds;
}

async function seedCourses(count: number = 10, fournisseurIds: string[] = []) {
  log(`\n🎓 Génération de ${count} formations vidéo PAYANTES...`, 'blue');
  
  const courseIds: string[] = [];
  
  const categories = ['Programming', 'Web Development', 'Data Science', 'Design', 'Marketing', 'Business', 'Mobile Development'];
  const levels: Array<'beginner' | 'intermediate' | 'advanced' | 'all-levels'> = ['beginner', 'intermediate', 'advanced', 'all-levels'];
  const languages = ['fr', 'en'];
  
  const titles = [
    'Maîtrisez React et Next.js de A à Z',
    'Python pour l\'Intelligence Artificielle',
    'Marketing Digital: Stratégies Avancées 2024',
    'UI/UX Design Professionnel',
    'Node.js et API REST: Guide Complet',
    'Data Science avec Python et TensorFlow',
    'E-commerce: De l\'Idée au Premier Million',
    'TypeScript: Développement Moderne et Scalable',
    'SEO et Growth Hacking Avancé',
    'Flutter: Applications Mobiles Cross-Platform'
  ];
  
  for (let i = 0; i < Math.min(count, titles.length); i++) {
    try {
      const fournisseurId = fournisseurIds.length > 0
        ? fournisseurIds[Math.floor(Math.random() * fournisseurIds.length)]
        : `fournisseur_${i}`;
      
      const chaptersCount = Math.floor(Math.random() * 6) + 4; // 4-9 chapitres
      const videosPerChapter = Math.floor(Math.random() * 5) + 4; // 4-8 vidéos par chapitre
      const videosCount = chaptersCount * videosPerChapter;
      const totalMinutes = videosCount * (Math.floor(Math.random() * 18) + 8); // 8-25 min par vidéo
      
      // Prix PAYANT entre $30 et $120
      const price = Math.floor(Math.random() * 90) + 30;
      
      const course = {
        fournisseurId,
        fournisseurName: `Expert Formateur ${i + 1}`,
        fournisseurVerified: Math.random() > 0.2,
        title: titles[i],
        subtitle: `Formation complète et pratique avec projets réels`,
        description: `Une formation complète pour maîtriser les concepts essentiels et avancés. Avec plus de ${videosCount} vidéos HD, des projets pratiques, des quiz interactifs et un certificat de complétion reconnu. Accès illimité à vie + mises à jour gratuites.`,
        thumbnailUrl: `https://picsum.photos/seed/course${i}/800/450`,
        bannerUrl: `https://picsum.photos/seed/coursebanner${i}/1920/1080`,
        trailerUrl: Math.random() > 0.3 ? `https://storage.example.com/courses/${i}/trailer.mp4` : undefined,
        category: [categories[Math.floor(Math.random() * categories.length)], categories[Math.floor(Math.random() * categories.length)]].filter((v, idx, a) => a.indexOf(v) === idx),
        language: languages[Math.floor(Math.random() * languages.length)],
        level: levels[Math.floor(Math.random() * levels.length)],
        chaptersCount,
        videosCount,
        totalDuration: {
          hours: Math.floor(totalMinutes / 60),
          minutes: totalMinutes % 60
        },
        chapterIds: Array.from({ length: chaptersCount }, (_, idx) => `chapter_${i}_${idx}`),
        hasQuizzes: Math.random() > 0.3,
        hasCertificate: Math.random() > 0.2,
        hasDownloadableResources: Math.random() > 0.4,
        priceUSD: price,
        currency: 'USD',
        learningObjectives: [
          'Maîtriser les concepts fondamentaux et avancés',
          'Développer des projets réels professionnels',
          'Comprendre et appliquer les meilleures pratiques',
          'Obtenir une certification reconnue par l\'industrie',
          'Accéder à une communauté d\'entraide'
        ],
        requirements: ['Motivation et envie d\'apprendre', 'Un ordinateur avec accès internet', 'Bases en informatique'],
        targetAudience: ['Développeurs débutants et intermédiaires', 'Professionnels en reconversion', 'Étudiants en informatique', 'Entrepreneurs tech'],
        enrolledStudents: Math.floor(Math.random() * 3000) + 200,
        sales: Math.floor(Math.random() * 3000) + 200,
        rating: (Math.random() * 1.3 + 3.7).toFixed(1),
        reviewCount: Math.floor(Math.random() * 400) + 50,
        completionRate: Math.floor(Math.random() * 35) + 55, // 55-90%
        isActive: true,
        isFeatured: Math.random() > 0.5,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await db!.collection('videoCourses').add(course);
      courseIds.push(docRef.id);
      
      // Créer les chapitres pour cette formation
      await seedChaptersForCourse(docRef.id, chaptersCount, videosPerChapter);
      
      log(`  ✓ Formation créée: "${course.title}" - $${course.priceUSD} - ${course.videosCount} leçons - ${course.totalDuration.hours}h${course.totalDuration.minutes}m`, 'green');
    } catch (error) {
      log(`  ✗ Erreur création formation ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`\n✅ ${courseIds.length} formations créées avec succès!`, 'green');
  return courseIds;
}

async function seedChaptersForCourse(courseId: string, chaptersCount: number, videosPerChapter: number) {
  for (let i = 0; i < chaptersCount; i++) {
    const lessons = [];
    let chapterDurationMinutes = 0;
    
    for (let j = 0; j < videosPerChapter; j++) {
      const lessonMinutes = Math.floor(Math.random() * 18) + 8; // 8-25 min
      chapterDurationMinutes += lessonMinutes;
      
      lessons.push({
        id: `lesson_${i}_${j}`,
        chapterId: `chapter_${i}`,
        order: j + 1,
        title: `Leçon ${j + 1}: ${['Introduction', 'Concepts clés', 'Pratique guidée', 'Projet', 'Exercices', 'Récapitulatif'][Math.floor(Math.random() * 6)]}`,
        description: `Dans cette leçon, nous allons explorer les concepts essentiels et les mettre en pratique avec des exemples concrets.`,
        videoUrl: `https://storage.example.com/courses/${courseId}/chapter${i}/lesson${j}.mp4`,
        duration: {
          hours: 0,
          minutes: lessonMinutes
        },
        isFree: i === 0 && j < 2, // 2 premières leçons du 1er chapitre gratuites (preview)
        attachments: Math.random() > 0.5 ? [
          {
            name: 'Code source de la leçon',
            url: `https://storage.example.com/courses/${courseId}/resources/lesson${i}_${j}_code.zip`,
            type: 'code'
          },
          {
            name: 'Support PDF',
            url: `https://storage.example.com/courses/${courseId}/resources/lesson${i}_${j}_slides.pdf`,
            type: 'pdf'
          }
        ] : undefined
      });
    }
    
    const chapter = {
      courseId,
      order: i + 1,
      title: `Chapitre ${i + 1}: ${['Introduction et Bases', 'Concepts Fondamentaux', 'Techniques Avancées', 'Projet Pratique', 'Optimisation', 'Déploiement', 'Bonnes Pratiques', 'Cas Réels'][i] || 'Module Avancé'}`,
      description: `Ce chapitre couvre les aspects essentiels avec des exemples pratiques et des projets guidés.`,
      duration: {
        hours: Math.floor(chapterDurationMinutes / 60),
        minutes: chapterDurationMinutes % 60
      },
      lessons,
      quizId: Math.random() > 0.4 ? `quiz_${i}` : undefined
    };
    
    await db!.collection('courseChapters').add(chapter);
  }
}

async function main() {
  log('\n🚀 Démarrage du seeding E-books & Formations...', 'cyan');
  log('====================================================\n', 'cyan');
  
  try {
    // Récupérer les fournisseurs existants
    const fournisseurIds = await getFournisseurIds();
    
    // 1. Créer les e-books
    const ebookIds = await seedEbooks(15, fournisseurIds);
    
    // 2. Créer les formations vidéo
    const courseIds = await seedCourses(10, fournisseurIds);
    
    // Résumé
    log('\n====================================================', 'cyan');
    log('✨ SEEDING TERMINÉ AVEC SUCCÈS! ✨', 'cyan');
    log('====================================================\n', 'cyan');
    
    log('📊 Résumé:', 'yellow');
    log(`  • ${ebookIds.length} e-books PAYANTS créés 📚`, 'yellow');
    log(`  • ${courseIds.length} formations vidéo PAYANTES créées 🎓`, 'yellow');
    log(`  • Prix e-books: $10 - $60`, 'yellow');
    log(`  • Prix formations: $30 - $120`, 'yellow');
    log('\n✅ Toutes les données ont été insérées dans Firebase!\n', 'green');
    log('💡 Accédez aux pages:', 'cyan');
    log('   📚 E-books: http://localhost:3000/ebooks', 'cyan');
    log('   🎓 Formations: http://localhost:3000/courses\n', 'cyan');
    
  } catch (error) {
    log(`\n❌ Erreur lors du seeding: ${error}`, 'red');
    console.error(error);
    process.exit(1);
  }
}

// Exécuter le script
main().then(() => {
  log('🎉 Script terminé!', 'green');
  process.exit(0);
}).catch((error) => {
  log(`❌ Erreur fatale: ${error}`, 'red');
  console.error(error);
  process.exit(1);
});
