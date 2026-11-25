// scripts/seedFirebase.ts
/**
 * Script pour générer et insérer des fausses données dans Firebase Firestore
 * 
 * Usage: npx tsx scripts/seedFirebase.ts
 */

import { collection, addDoc, setDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase/config';
import {
  createMockProduct,
  createMockClient,
  createMockFournisseur,
  createMockMarketiste,
  createMockOrder,
  createMockUser,
  createMockReview,
  createMockMarketingCode
} from '../lib/factories';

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

async function seedProducts(count: number = 50, fournisseurIds: string[] = []) {
  log(`\n📦 Génération de ${count} produits...`, 'blue');
  
  const productIds: string[] = [];
  
  for (let i = 0; i < count; i++) {
    try {
      const fournisseurId =
        fournisseurIds.length > 0
          ? fournisseurIds[Math.floor(Math.random() * fournisseurIds.length)]
          : undefined;
      const product = createMockProduct(
        fournisseurId ? { fournisseurId, fournisseurVerified: true } : {}
      );
      
      // Convertir les dates en Timestamp pour Firebase
      const productData = {
        ...product,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      };
      
      const docRef = await addDoc(collection(db, 'products'), productData);
      productIds.push(docRef.id);
      
      if ((i + 1) % 10 === 0) {
        log(`  ✓ ${i + 1}/${count} produits créés`, 'green');
      }
    } catch (error) {
      log(`  ✗ Erreur lors de la création du produit ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${productIds.length} produits créés avec succès!`, 'green');
  return productIds;
}

async function seedUsers(count: number = 10) {
  log(`\n👥 Génération de ${count} utilisateurs...`, 'blue');
  
  const userIds: string[] = [];
  const userTypes = [
    { type: 'client', count: 4 },
    { type: 'fournisseur', count: 3 },
    { type: 'marketiste', count: 2 },
    { type: 'admin', count: 1 }
  ];
  
  for (const { type, count: typeCount } of userTypes) {
    for (let i = 0; i < typeCount; i++) {
      try {
        let user;
        
        switch (type) {
          case 'client':
            user = createMockClient();
            break;
          case 'fournisseur':
            user = createMockFournisseur({ approvalStatus: 'approved' });
            break;
          case 'marketiste':
            user = createMockMarketiste({ approvalStatus: 'approved' });
            break;
          case 'admin':
            user = createMockUser({ role: 'admin', approvalStatus: 'approved' });
            break;
          default:
            user = createMockClient();
        }
        
        // Convertir les dates en Timestamp pour Firebase
        const userData = {
          ...user,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          approvedAt: user.approvedAt || null
        };
        
        // Utiliser l'ID généré comme ID du document
        await setDoc(doc(db, 'users', user.id), userData);
        userIds.push(user.id);
        
        log(`  ✓ ${type} créé: ${user.email}`, 'green');
      } catch (error) {
        log(`  ✗ Erreur lors de la création de l'utilisateur ${type}: ${error}`, 'red');
      }
    }
  }
  
  log(`✅ ${userIds.length} utilisateurs créés avec succès!`, 'green');
  return userIds;
}

async function seedOrders(count: number = 20, productIds: string[], userIds: string[]) {
  log(`\n🛒 Génération de ${count} commandes...`, 'blue');
  
  const orderIds: string[] = [];
  const clientIds = userIds.slice(0, 4); // Les 4 premiers sont des clients
  const fournisseurIds = userIds.slice(4, 7); // Les 3 suivants sont des fournisseurs
  
  for (let i = 0; i < count; i++) {
    try {
      const tempOrder = createMockOrder();
      const order = createMockOrder({
        clientId: clientIds[Math.floor(Math.random() * clientIds.length)],
        fournisseurId: fournisseurIds[Math.floor(Math.random() * fournisseurIds.length)],
        products: tempOrder.products.map(p => ({
          ...p,
          productId: productIds[Math.floor(Math.random() * productIds.length)]
        }))
      });
      
      // Convertir les dates en Timestamp pour Firebase
      const orderData = {
        ...order,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        paidAt: order.paidAt || null,
        shippedAt: order.shippedAt || null,
        deliveredAt: order.deliveredAt || null
      };
      
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      orderIds.push(docRef.id);
      
      if ((i + 1) % 5 === 0) {
        log(`  ✓ ${i + 1}/${count} commandes créées`, 'green');
      }
    } catch (error) {
      log(`  ✗ Erreur lors de la création de la commande ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${orderIds.length} commandes créées avec succès!`, 'green');
  return orderIds;
}

async function seedReviews(count: number = 30, productIds: string[], userIds: string[]) {
  log(`\n⭐ Génération de ${count} avis...`, 'blue');
  
  const reviewIds: string[] = [];
  const clientIds = userIds.slice(0, 4);
  
  for (let i = 0; i < count; i++) {
    try {
      const review = createMockReview({
        productId: productIds[Math.floor(Math.random() * productIds.length)],
        clientId: clientIds[Math.floor(Math.random() * clientIds.length)]
      });
      
      // Convertir les dates en Timestamp pour Firebase
      const reviewData = {
        ...review,
        createdAt: review.createdAt,
        response: review.response ? {
          ...review.response,
          createdAt: review.response.createdAt
        } : null
      };
      
      const docRef = await addDoc(collection(db, 'reviews'), reviewData);
      reviewIds.push(docRef.id);
      
      if ((i + 1) % 10 === 0) {
        log(`  ✓ ${i + 1}/${count} avis créés`, 'green');
      }
    } catch (error) {
      log(`  ✗ Erreur lors de la création de l'avis ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${reviewIds.length} avis créés avec succès!`, 'green');
  return reviewIds;
}

async function seedMarketingCodes(count: number = 10, userIds: string[]) {
  log(`\n🎫 Génération de ${count} codes marketing...`, 'blue');
  
  const codeIds: string[] = [];
  const marketisteIds = userIds.slice(7, 9); // Les 2 marketistes
  
  for (let i = 0; i < count; i++) {
    try {
      const code = createMockMarketingCode({
        marketisteId: marketisteIds[Math.floor(Math.random() * marketisteIds.length)]
      });
      
      // Convertir les dates en Timestamp pour Firebase
      const codeData = {
        ...code,
        validFrom: code.validFrom,
        validUntil: code.validUntil || null
      };
      
      const docRef = await addDoc(collection(db, 'marketingCodes'), codeData);
      codeIds.push(docRef.id);
      
      log(`  ✓ Code créé: ${code.code}`, 'green');
    } catch (error) {
      log(`  ✗ Erreur lors de la création du code ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${codeIds.length} codes marketing créés avec succès!`, 'green');
  return codeIds;
}

async function seedEbooks(count: number = 15, fournisseurIds: string[] = []) {
  log(`\n📚 Génération de ${count} e-books...`, 'blue');
  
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
      
      const selectedFormats = formats.slice(0, Math.floor(Math.random() * 2) + 1);
      const fileUrls: any = {};
      selectedFormats.forEach(format => {
        fileUrls[format] = `https://storage.example.com/ebooks/${i}/${format}`;
      });
      
      const ebook = {
        fournisseurId,
        fournisseurName: `Éditeur ${i + 1}`,
        fournisseurVerified: Math.random() > 0.3,
        title: titles[i],
        subtitle: `Guide pratique et complet pour ${new Date().getFullYear()}`,
        description: `Ce livre numérique offre une approche complète et pratique. Découvrez les meilleures stratégies, techniques et outils pour réussir. Idéal pour débutants et professionnels.`,
        coverImageUrl: `https://picsum.photos/seed/ebook${i}/400/600`,
        author: `Auteur ${i + 1}`,
        category: [categories[Math.floor(Math.random() * categories.length)]],
        language: languages[Math.floor(Math.random() * languages.length)],
        pages: Math.floor(Math.random() * 300) + 100,
        publishDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        isbn: `978-${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 90000000) + 10000000}`,
        formats: selectedFormats,
        fileUrls,
        fileSize: Math.floor(Math.random() * 50) + 5,
        priceUSD: Math.floor(Math.random() * 45) + 10, // Prix entre $10 et $55
        currency: 'USD' as any,
        previewUrl: Math.random() > 0.5 ? `https://storage.example.com/ebooks/${i}/preview.pdf` : undefined,
        previewPages: Math.floor(Math.random() * 20) + 10,
        sales: Math.floor(Math.random() * 500),
        rating: Math.random() * 2 + 3, // 3.0 - 5.0
        reviewCount: Math.floor(Math.random() * 100),
        views: Math.floor(Math.random() * 2000) + 100,
        isActive: true,
        isFeatured: Math.random() > 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'ebooks'), ebook);
      ebookIds.push(docRef.id);
      
      log(`  ✓ E-book créé: ${ebook.title} ($${ebook.priceUSD})`, 'green');
    } catch (error) {
      log(`  ✗ Erreur lors de la création de l'e-book ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${ebookIds.length} e-books créés avec succès!`, 'green');
  return ebookIds;
}

async function seedCourses(count: number = 10, fournisseurIds: string[] = []) {
  log(`\n🎓 Génération de ${count} formations vidéo...`, 'blue');
  
  const courseIds: string[] = [];
  
  const categories = ['Programming', 'Web Development', 'Data Science', 'Design', 'Marketing', 'Business'];
  const levels: Array<'beginner' | 'intermediate' | 'advanced' | 'all-levels'> = ['beginner', 'intermediate', 'advanced', 'all-levels'];
  const languages = ['fr', 'en'];
  
  const titles = [
    'Maîtrisez React et Next.js',
    'Python pour l\'Intelligence Artificielle',
    'Marketing Digital: Stratégies Avancées',
    'UI/UX Design Professionnel',
    'Node.js et API REST',
    'Data Science avec Python',
    'E-commerce: De l\'Idée au Lancement',
    'TypeScript: Développement Moderne',
    'SEO et Growth Hacking',
    'Flutter: Applications Mobiles Cross-Platform'
  ];
  
  for (let i = 0; i < Math.min(count, titles.length); i++) {
    try {
      const fournisseurId = fournisseurIds.length > 0
        ? fournisseurIds[Math.floor(Math.random() * fournisseurIds.length)]
        : `fournisseur_${i}`;
      
      const chaptersCount = Math.floor(Math.random() * 5) + 3; // 3-7 chapitres
      const videosPerChapter = Math.floor(Math.random() * 4) + 3; // 3-6 vidéos par chapitre
      const videosCount = chaptersCount * videosPerChapter;
      const totalMinutes = videosCount * (Math.floor(Math.random() * 15) + 5); // 5-20 min par vidéo
      
      const course = {
        fournisseurId,
        fournisseurName: `Instructeur ${i + 1}`,
        fournisseurVerified: Math.random() > 0.3,
        title: titles[i],
        subtitle: `Formation complète et pratique`,
        description: `Une formation complète pour maîtriser les concepts essentiels et avancés. Avec des projets pratiques, des quiz et un certificat de complétion.`,
        thumbnailUrl: `https://picsum.photos/seed/course${i}/800/450`,
        trailerUrl: Math.random() > 0.5 ? `https://storage.example.com/courses/${i}/trailer.mp4` : undefined,
        category: [categories[Math.floor(Math.random() * categories.length)]],
        language: languages[Math.floor(Math.random() * languages.length)],
        level: levels[Math.floor(Math.random() * levels.length)],
        chaptersCount,
        videosCount,
        totalDuration: {
          hours: Math.floor(totalMinutes / 60),
          minutes: totalMinutes % 60
        },
        chapterIds: Array.from({ length: chaptersCount }, (_, idx) => `chapter_${i}_${idx}`),
        hasQuizzes: Math.random() > 0.4,
        hasCertificate: Math.random() > 0.3,
        hasDownloadableResources: Math.random() > 0.5,
        priceUSD: Math.floor(Math.random() * 90) + 30, // Prix entre $30 et $120
        currency: 'USD' as any,
        learningObjectives: [
          'Maîtriser les concepts fondamentaux',
          'Développer des projets réels',
          'Comprendre les meilleures pratiques',
          'Obtenir une certification reconnue'
        ],
        requirements: ['Bases en programmation', 'Un ordinateur avec accès internet'],
        targetAudience: ['Développeurs débutants', 'Professionnels en reconversion', 'Étudiants'],
        enrolledStudents: Math.floor(Math.random() * 2000) + 100,
        sales: Math.floor(Math.random() * 2000) + 100,
        rating: Math.random() * 1.5 + 3.5, // 3.5 - 5.0
        reviewCount: Math.floor(Math.random() * 300),
        completionRate: Math.floor(Math.random() * 40) + 50, // 50-90%
        isActive: true,
        isFeatured: Math.random() > 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, 'videoCourses'), course);
      courseIds.push(docRef.id);
      
      // Créer les chapitres pour cette formation
      await seedChaptersForCourse(docRef.id, chaptersCount, videosPerChapter);
      
      log(`  ✓ Formation créée: ${course.title} ($${course.priceUSD}) - ${course.videosCount} leçons`, 'green');
    } catch (error) {
      log(`  ✗ Erreur lors de la création de la formation ${i + 1}: ${error}`, 'red');
    }
  }
  
  log(`✅ ${courseIds.length} formations créées avec succès!`, 'green');
  return courseIds;
}

async function seedChaptersForCourse(courseId: string, chaptersCount: number, videosPerChapter: number) {
  for (let i = 0; i < chaptersCount; i++) {
    const lessons = [];
    let chapterDurationMinutes = 0;
    
    for (let j = 0; j < videosPerChapter; j++) {
      const lessonMinutes = Math.floor(Math.random() * 15) + 5; // 5-20 min
      chapterDurationMinutes += lessonMinutes;
      
      lessons.push({
        id: `lesson_${i}_${j}`,
        chapterId: `chapter_${i}`,
        order: j + 1,
        title: `Leçon ${j + 1}: Partie pratique`,
        description: `Dans cette leçon, nous allons explorer...`,
        videoUrl: `https://storage.example.com/courses/${courseId}/chapter${i}/lesson${j}.mp4`,
        duration: {
          hours: 0,
          minutes: lessonMinutes
        },
        isFree: i === 0 && j < 2, // 2 premières leçons du 1er chapitre gratuites
        attachments: Math.random() > 0.6 ? [
          {
            name: 'Code source',
            url: `https://storage.example.com/courses/${courseId}/resources/code${j}.zip`,
            type: 'code' as any
          }
        ] : undefined
      });
    }
    
    const chapter = {
      courseId,
      order: i + 1,
      title: `Chapitre ${i + 1}: Introduction`,
      description: `Ce chapitre couvre les bases essentielles`,
      duration: {
        hours: Math.floor(chapterDurationMinutes / 60),
        minutes: chapterDurationMinutes % 60
      },
      lessons,
      quizId: Math.random() > 0.5 ? `quiz_${i}` : undefined
    };
    
    await addDoc(collection(db, 'courseChapters'), chapter);
  }
}

async function main() {
  log('\n🚀 Démarrage du seeding de Firebase Firestore...', 'cyan');
  log('================================================\n', 'cyan');
  
  try {
    // 1. Créer les utilisateurs d'abord
    const userIds = await seedUsers(10);
    
    // 2. Créer les produits
    const fournisseurIds = userIds.slice(4, 7); // Les 3 fournisseurs créés
    const productIds = await seedProducts(50, fournisseurIds);
    
    // 3. Créer les commandes
    const orderIds = await seedOrders(20, productIds, userIds);
    
    // 4. Créer les avis
    const reviewIds = await seedReviews(30, productIds, userIds);
    
    // 5. Créer les codes marketing
    const codeIds = await seedMarketingCodes(10, userIds);
    
    // 6. Créer les e-books
    const ebookIds = await seedEbooks(15, fournisseurIds);
    
    // 7. Créer les formations vidéo
    const courseIds = await seedCourses(10, fournisseurIds);
    
    // Résumé
    log('\n================================================', 'cyan');
    log('✨ SEEDING TERMINÉ AVEC SUCCÈS! ✨', 'cyan');
    log('================================================\n', 'cyan');
    
    log('📊 Résumé:', 'yellow');
    log(`  • ${userIds.length} utilisateurs`, 'yellow');
    log(`  • ${productIds.length} produits`, 'yellow');
    log(`  • ${orderIds.length} commandes`, 'yellow');
    log(`  • ${reviewIds.length} avis`, 'yellow');
    log(`  • ${codeIds.length} codes marketing`, 'yellow');
    log(`  • ${ebookIds.length} e-books 📚`, 'yellow');
    log(`  • ${courseIds.length} formations vidéo 🎓`, 'yellow');
    log('\n✅ Toutes les données ont été insérées dans Firebase!\n', 'green');
    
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
