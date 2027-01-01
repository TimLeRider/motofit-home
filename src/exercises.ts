export type Focus = 'core' | 'legs' | 'grip' | 'neck'
export const FOCUS: Record<Focus, string> = { core: 'Gainage', legs: 'Jambes & stabilité', grip: 'Grip & haut du corps', neck: 'Cou & mobilité' }
// nom|focus|t (secondes) ou r (reps)|valeur|par côté|comment|erreur à éviter|respiration|plus facile|plus dur
const RAW = `Planche|core|t|40|0|Coudes sous les épaules, fessiers serrés, corps aligné.|Bassin qui s'affaisse.|Lente et continue.|Sur les genoux.|Lever un pied.
Planche latérale|core|t|30|1|Sur un coude, hanches hautes.|Bassin en arrière.|Expirer en montant.|Genoux au sol.|Lever la jambe du dessus.
Hollow hold|core|t|25|0|Bas du dos plaqué, épaules et jambes décollées.|Dos qui se cambre.|Petites expirations.|Genoux pliés.|Bras derrière la tête.
Dead bug|core|r|12|0|Sur le dos, tendre bras et jambe opposés.|Décoller les lombaires.|Expirer en tendant.|Jambes seules.|Pause de 3 s.
Superman|core|r|12|0|À plat ventre, lever bras et jambes.|Casser la nuque.|Expirer en montant.|Bras seuls.|Tenir 3 s.
Bird dog|core|r|10|1|À quatre pattes, tendre bras et jambe opposés.|Bassin qui tourne.|Expirer en tendant.|Jambe seule.|Coude vers genou.
Squat|legs|r|15|0|Pieds largeur d'épaules, hanches en arrière.|Genoux qui rentrent.|Expirer en remontant.|Vers une chaise.|Descente en 4 s.
Chaise au mur|legs|t|40|0|Dos au mur, cuisses proches de l'horizontale.|Mains sur les cuisses.|Régulière.|Moins bas.|Serrer les genoux comme sur le réservoir.
Fentes arrière|legs|r|10|1|Grand pas arrière, buste droit.|Genou avant vers l'intérieur.|Expirer en poussant.|Se tenir au mur.|Pause en bas.
Fentes latérales|legs|r|8|1|Pousser la hanche d'un côté, autre jambe tendue.|Talon décollé.|Expirer au retour.|Amplitude réduite.|Enchaîner sans pause.
Squat position pilote|legs|t|30|0|Demi-squat, dos plat, bras au guidon, regard loin.|Dos rond.|Ventrale, calme.|Plus haut.|Transferts droite-gauche.
Pont fessier|legs|r|15|0|Sur le dos, monter le bassin.|Cambrer.|Expirer en haut.|Amplitude réduite.|Sur une jambe.
Pompes|grip|r|10|0|Corps gainé, coudes à 45°.|Coudes écartés.|Expirer en poussant.|Sur les genoux.|Descente en 3 s.
Pompes épaules|grip|r|8|0|Bassin haut, tête vers le sol.|Dos rond.|Expirer en poussant.|Mains surélevées sur un mur.|Pieds surélevés.
Ouvre-ferme mains|grip|t|40|0|Bras tendus, fermer et ouvrir vite les mains.|Lâcher les bras.|Ne pas bloquer.|Coudes pliés.|Serrer plus fort.
Isométrie poignets|grip|t|30|1|Paume contre paume opposée, résister en flexion puis extension.|Forcer sur une douleur.|Continue.|Force modérée.|Bras tendu.
Appui poignets|grip|r|10|0|À quatre pattes, balancer doucement le poids sur les mains.|Aller trop loin.|Calme.|Moins de poids.|Pompes de poignets sur genoux.
Isométrie du cou|neck|t|20|0|Main au front, résister 5 s ; puis arrière et côtés.|À-coups.|Ne pas bloquer.|Pression légère.|Tenir 10 s par direction.
Rotations thoraciques|neck|r|8|1|À quatre pattes, main à la nuque, ouvrir le coude au ciel.|Tourner le bassin.|Expirer en ouvrant.|Petite amplitude.|Pause en haut.
Étirement hanches|neck|t|30|1|Genou arrière au sol, basculer le bassin.|Cambrer.|Lente.|Coussin sous le genou.|Lever le bras.`
export const EXERCISES = RAW.split('\n').map(l => {
  const [name, focus, mode, value, side, how, avoid, breath, easier, harder] = l.split('|')
  return { name, focus: focus as Focus, timed: mode === 't', value: +value, side: side === '1', how, avoid, breath, easier, harder }
})
export type Exercise = typeof EXERCISES[number]
