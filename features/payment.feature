# language: fr
Fonctionnalité: Gestion des paiements BaaS
  En tant que marchand
  Je souhaite créer et gérer des paiements
  Afin d'encaisser mes clients

  Contexte:
    Étant donné un marchand actif

  Scénario: Création d'un paiement valide
    Quand il crée un paiement de 100 EUR
    Alors le paiement est créé avec le statut "created"

  Scénario: Autorisation d'un paiement
    Étant donné un paiement de 100 EUR avec le statut "created"
    Quand le marchand autorise le paiement
    Alors le paiement passe au statut "authorized"

  Scénario: Capture totale d'un paiement autorisé
    Étant donné un paiement de 100 EUR avec le statut "authorized"
    Quand le marchand capture le paiement pour le montant total
    Alors le paiement passe au statut "captured"

  Scénario: Remboursement total d'un paiement capturé
    Étant donné un paiement de 100 EUR avec le statut "captured"
    Quand le marchand rembourse le paiement pour le montant total
    Alors le paiement passe au statut "refunded"
