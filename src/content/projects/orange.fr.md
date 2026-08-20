---
lang: fr
project: orange
order: 4
published: true
featured: false
title: Orange Ready Party
tagline: Inscription, billet d'invitation à QR unique et check-in à l'entrée, livrés sur un hébergement cPanel sans aucune dépendance externe.
client: Orange Cameroun — réalisation McCANN
year: "2026"
role: "Conception et développement, de l'analyse à la livraison"
team: "Seul développeur"
duration: "Une journée"
problem: >-
  Orange Cameroun devait gérer les inscriptions à une soirée d'activation, en
  envoyer une invitation nominative à chaque inscrit et contrôler les entrées
  le soir même. La contrainte n'était pas fonctionnelle mais opérationnelle :
  l'hébergement disponible était un compte cPanel mutualisé, sans Node, sans
  conteneur, sans service tiers autorisé, et la porte devait fonctionner même
  si le Wi-Fi du lieu lâchait. Un stack moderne était hors de question.
result: >-
  Un invité s'inscrit, reçoit immédiatement un billet personnalisé aux couleurs
  de la marque avec un QR unique, affiché à l'écran et téléchargeable. Le
  contrôle à l'entrée se fait au scan, et le tableau de bord organisateur suit
  les confirmés, les présents, le taux de présence et les arrivées par heure,
  avec export CSV.
decisions:
  - title: Tout en PHP sur cPanel, aucune dépendance externe
    chosen: "PHP 8, MySQL et Apache seuls"
    rejected: "Toute brique exigeant un accès shell"
    body: >-
      Le dispositif tient en PHP 8, MySQL et Apache, sans bibliothèque à
      installer ni service tiers appelé au moment de l'inscription. Ce n'est pas
      un choix de confort : le client fournissait un cPanel mutualisé, et toute
      brique nécessitant un accès shell ou un abonnement externe aurait
      transformé un déploiement d'une heure en négociation de plusieurs
      semaines. Contrainte d'exploitation d'abord, préférences techniques
      ensuite.
  - title: Idempotence garantie par la base, pas par le code applicatif
    chosen: "Index unique événement/téléphone"
    rejected: "Vérifier puis insérer depuis PHP"
    body: >-
      Un index unique sur le couple événement/téléphone empêche le doublon au
      niveau du moteur, et une re-soumission du même numéro réutilise le billet
      déjà émis au lieu d'en créer un second. Vérifier l'existence puis insérer
      depuis PHP aurait laissé passer les doublons sur double-clic ou sur envoi
      simultané — exactement ce qui arrive quand plusieurs centaines de
      personnes s'inscrivent dans la même demi-heure.
  - title: QR opaque, aucune donnée personnelle encodée
    chosen: "Un UUID sans signification"
    rejected: "Nom et téléphone encodés dans le QR"
    body: >-
      Le QR ne contient qu'un UUID sans signification, la correspondance avec
      l'invité restant en base. Encoder le nom et le numéro de téléphone aurait
      été plus simple et aurait permis un contrôle hors ligne, mais un billet
      circule : il est photographié, partagé, publié sur les réseaux. Un QR
      lisible par n'importe quel téléphone aurait exposé les coordonnées de
      chaque invité d'une soirée de marque.
  - title: Rendu d'image portable, du moteur au format d'UUID
    chosen: "Imagick avec repli GD, UUID en PHP"
    rejected: "Dépendre d'une extension ou d'une fonction SQL"
    body: >-
      La génération du billet utilise Imagick lorsqu'il est disponible et
      retombe sur GD sinon, et les UUID sont produits par PHP plutôt que par
      une fonction SQL. Sur un hébergement mutualisé, on ne choisit ni les
      extensions activées ni la variante du moteur — MySQL 8 ou MariaDB. Écrire
      pour les deux cas coûtait quelques dizaines de lignes ; le découvrir la
      veille de l'événement aurait coûté l'événement.
architecture:
  rows:
    - mode: chain
      nodes:
        - name: "landing"
          role: "Inscription de l'invité"
        - name: "api/rsvp.php"
          role: "Insertion idempotente"
    - mode: chain
      nodes:
        - name: "scanner"
          role: "Caméra du staff, à la porte"
        - name: "api/checkin.php"
          role: "Marquage de présence"
    - mode: chain
      nodes:
        - name: "index unique"
          role: "événement + téléphone — le doublon est refusé par le moteur"
          kind: guard
        - name: "invitation.php"
          role: "Imagick, repli GD"
        - name: "billet png"
          role: "QR opaque, aucune donnée personnelle"
          kind: term
  caption: >-
    Deux entrées convergent sur la même garde. C'est elle qui tient quand
    plusieurs centaines de personnes s'inscrivent dans la même demi-heure.
stack:
  - group: Backend
    items: ["PHP 8", "PDO", "Apache"]
  - group: Données
    items: ["MySQL 8", "MariaDB"]
  - group: Rendu
    items: ["Imagick", "GD"]
  - group: Front
    items: ["HTML", "CSS", "JavaScript"]
  - group: Hébergement
    items: ["cPanel", "AutoSSL"]
---

Le dispositif se lit comme une seule chaîne, de l'inscription à la porte.

La **landing page** recueille l'inscription et poste vers `api/rsvp.php`. Cet
endpoint insère l'invitation de manière idempotente, déclenche la génération du
billet et renvoie son URL, que la page affiche immédiatement avec un bouton de
téléchargement. L'URL du billet est déduite de l'hôte de la requête, ce qui
évite la configuration d'environnement la plus classiquement oubliée entre le
local et la production.

La **génération du billet** compose le visuel de la marque, y incruste le nom
de l'invité et le QR code, puis écrit un PNG servi directement par Apache. Les
polices Arimo sont embarquées dans le dépôt plutôt que chargées depuis un
service de polices — même raison qu'ailleurs : rien ne doit dépendre d'un
tiers au moment où l'invité attend son billet.

Le **contrôle à l'entrée** passe par une page de scan qui utilise la caméra du
téléphone du staff et appelle `api/checkin.php`, protégé par un PIN. Le
marquage de présence est idempotent lui aussi : rescanner un billet déjà validé
signale le doublon au lieu de le compter deux fois.

Le **tableau de bord organisateur** interroge `api/admin.php` pour les
indicateurs de la soirée — confirmés, présents, taux de présence, répartition
par ville, arrivées par heure — avec une liste filtrable et un export CSV. Les
PIN d'accès restent côté API et ne sont jamais stockés en base.
