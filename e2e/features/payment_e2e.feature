# language: fr
Fonctionnalité: Parcours Bout-en-Bout de Paiement
  En tant qu'orchestrateur de paiement
  Je veux m'assurer que le flux complet fonctionne entre l'API et le prestataire

  Scénario: Parcours complet succès - Création, Autorisation et Capture
    Étant donné que l'API et le PSP sont opérationnels
    Quand le marchand crée un paiement de 50 EUR
    Et qu'il autorise le paiement via l'API
    Et qu'il capture le paiement via l'API
    Alors le statut final du paiement en base est "captured"
