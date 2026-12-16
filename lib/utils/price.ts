/**
 * Utilitaires d'affichage des prix barrés.
 *
 * Règle métier : le prix barré est toujours affiché et toujours supérieur au
 * prix de vente (vert). Quand le fournisseur renseigne un prix original
 * (promotion), c'est celui-ci qui est utilisé. Sinon, on affiche un prix barré
 * calculé par défaut pour les anciennes données qui n'ont pas encore ce champ.
 */

/** Marge par défaut utilisée quand aucun prix original n'a été renseigné. */
export const DEFAULT_STRIKE_MARGIN = 0.3;

/**
 * Retourne le prix barré à afficher.
 * - si un prix original valide est fourni et supérieur au prix de vente -> on l'utilise ;
 * - sinon, on calcule un prix barré supérieur au prix de vente ;
 * - pour un article gratuit (prix <= 0), on ne fabrique pas de prix barré.
 */
export function getDisplayOriginalPrice(price: number, originalPrice?: number): number {
  const current = Number(price) || 0;
  const original = Number(originalPrice) || 0;

  if (original > current) return original;
  if (current <= 0) return original;

  const computed = Math.ceil(current * (1 + DEFAULT_STRIKE_MARGIN));
  return computed > current ? computed : current + 1;
}

/** Pourcentage de remise calculé à partir du prix barré affiché. */
export function getDiscountPercentage(price: number, originalPrice?: number): number {
  const original = getDisplayOriginalPrice(price, originalPrice);
  const current = Number(price) || 0;

  if (original <= current || current <= 0) return 0;
  return Math.round(((original - current) / original) * 100);
}
