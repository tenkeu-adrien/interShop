// Script pour vérifier les données dans Firebase
import { db } from '../lib/firebase/admin-config';

async function checkData() {
  try {
    console.log('\n🔍 Vérification des données Firebase...\n');
    
    if (!db) {
      console.error('❌ DB not initialized');
      return;
    }

    // Vérifier e-books
    const ebooksSnapshot = await db.collection('ebooks').limit(5).get();
    console.log(`📚 E-books trouvés: ${ebooksSnapshot.size}`);
    
    ebooksSnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\n  ${index + 1}. ${data.title}`);
      console.log(`     ID: ${doc.id}`);
      console.log(`     Prix: $${data.priceUSD}`);
      console.log(`     isActive: ${data.isActive}`);
      console.log(`     Catégorie: ${data.category}`);
    });

    // Vérifier formations
    const coursesSnapshot = await db.collection('videoCourses').limit(5).get();
    console.log(`\n\n🎓 Formations trouvées: ${coursesSnapshot.size}`);
    
    coursesSnapshot.docs.forEach((doc, index) => {
      const data = doc.data();
      console.log(`\n  ${index + 1}. ${data.title}`);
      console.log(`     ID: ${doc.id}`);
      console.log(`     Prix: $${data.priceUSD}`);
      console.log(`     isActive: ${data.isActive}`);
      console.log(`     Niveau: ${data.level}`);
    });

    console.log('\n\n✅ Vérification terminée!\n');
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

checkData();
