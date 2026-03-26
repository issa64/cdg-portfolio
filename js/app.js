/* ============================================
   ERP Contrôle de Gestion - Issa Gueltaoui
   Outil de présentation des réalisations
   ============================================ */

const ERP = {
    // ---- Storage ----
    save(key, data) {
        localStorage.setItem('cdg_' + key, JSON.stringify(data));
    },

    load(key) {
        const d = localStorage.getItem('cdg_' + key);
        return d ? JSON.parse(d) : null;
    },

    nextId(key) {
        const items = this.load(key) || [];
        return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    },

    getAll(key) { return this.load(key) || []; },
    getById(key, id) { return this.getAll(key).find(i => i.id === id); },

    add(key, item) {
        const items = this.getAll(key);
        item.id = this.nextId(key);
        item.createdAt = new Date().toISOString();
        items.push(item);
        this.save(key, items);
        return item;
    },

    update(key, id, data) {
        const items = this.getAll(key);
        const idx = items.findIndex(i => i.id === id);
        if (idx !== -1) {
            items[idx] = { ...items[idx], ...data, updatedAt: new Date().toISOString() };
            this.save(key, items);
            return items[idx];
        }
        return null;
    },

    remove(key, id) {
        const items = this.getAll(key).filter(i => i.id !== id);
        this.save(key, items);
    },

    // ---- Formatting ----
    formatDate(d) {
        if (!d) return '-';
        return new Intl.DateTimeFormat('fr-FR').format(new Date(d));
    },
    formatDateInput(d) {
        if (!d) return '';
        return new Date(d).toISOString().split('T')[0];
    },
    formatMoney(n) {
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD' }).format(n || 0);
    },

    // ---- Toast ----
    toast(message, type = 'success') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }
        const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
        const t = document.createElement('div');
        t.className = `toast ${type}`;
        t.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;
        container.appendChild(t);
        setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3000);
    },

    openModal(id) { document.getElementById(id).classList.add('active'); },
    closeModal(id) { document.getElementById(id).classList.remove('active'); },
    confirm(msg) { return window.confirm(msg); },

    filterTable(tableId, searchValue) {
        const rows = document.querySelectorAll(`#${tableId} tbody tr`);
        const q = searchValue.toLowerCase();
        rows.forEach(row => {
            row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
    },

    paginate(items, page, perPage = 10) {
        const total = Math.ceil(items.length / perPage);
        const start = (page - 1) * perPage;
        return { items: items.slice(start, start + perPage), page, total, count: items.length };
    },

    renderPagination(containerId, current, total, callback) {
        const c = document.getElementById(containerId);
        if (!c || total <= 1) { if (c) c.innerHTML = ''; return; }
        let html = `<span>Page ${current} / ${total}</span><div class="pagination-buttons">`;
        for (let i = 1; i <= total; i++) {
            html += `<button class="${i === current ? 'active' : ''}" onclick="${callback}(${i})">${i}</button>`;
        }
        html += '</div>';
        c.innerHTML = html;
    },

    exportCSV(data, headers, filename) {
        const headerRow = headers.map(h => h.label).join(';');
        const rows = data.map(item =>
            headers.map(h => {
                let val = typeof h.key === 'function' ? h.key(item) : (item[h.key] || '');
                return `"${String(val).replace(/"/g, '""')}"`;
            }).join(';')
        );
        const csv = '\uFEFF' + headerRow + '\n' + rows.join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click();
        URL.revokeObjectURL(url);
        this.toast('Export CSV terminé');
    },

    toggleSidebar() {
        document.querySelector('.sidebar').classList.toggle('open');
    },

    // ---- File Icon by format ----
    getFileIcon(format) {
        const icons = { excel: '📗', pdf: '📕', word: '📘', powerpoint: '📙', image: '🖼️', autre: '📄' };
        return icons[format] || '📄';
    },

    // ---- Init Demo Data ----
    initDemoData() {
        if (this.load('initialized')) return;

        // === MISSIONS (Entreprises) ===
        const missions = [
            {
                id: 1, entreprise: 'DISTRI-FER', secteur: 'Distribution / Industrie', poste: 'Contrôleur de Gestion',
                debut: '2023-09-01', fin: null, enCours: true, ville: 'Casablanca',
                description: 'Distribution de produits sidérurgiques. Mise en place du contrôle de gestion, reporting financier, implémentation SAGE X3, calcul des coûts de revient, pilotage SMQ ISO 9001.',
                logo: '🏭'
            },
            {
                id: 2, entreprise: 'RED PACK', secteur: 'Emballage / Industrie', poste: 'Contrôleur de Gestion',
                debut: '2022-10-01', fin: '2023-08-31', enCours: false, ville: 'Agadir',
                description: 'Industrie d\'emballage. Élaboration d\'outils de gestion, décomposition des coûts, préparation budgétaire, reporting et suivi des écarts.',
                logo: '📦'
            },
            {
                id: 3, entreprise: 'Cabinet VECTEURS', secteur: 'Conseil / Consulting', poste: 'Chargé de mission',
                debut: '2021-10-01', fin: '2022-09-30', enCours: false, ville: 'Agadir',
                description: 'Cabinet de conseil. Business plans, études de faisabilité, accompagnement ISO 9001, amélioration supply chain, développement territorial.',
                logo: '💼'
            },
            {
                id: 4, entreprise: 'Communes GOULMIMA & GHRIS', secteur: 'Secteur public', poste: 'Stagiaire',
                debut: '2020-05-01', fin: '2020-07-31', enCours: false, ville: 'Goulmima',
                description: 'Stage d\'observation. Recherche sur les pratiques de l\'audit interne dans les établissements publics.',
                logo: '🏛️'
            }
        ];

        // === LIVRABLES ===
        const livrables = [
            // DISTRI-FER
            { id: 1, missionId: 1, titre: 'Tableau de bord financier mensuel', type: 'Reporting', statut: 'recurrent', dateCreation: '2023-10-01', description: 'Dashboard KPIs financiers : CA, marge brute, EBITDA, BFR, trésorerie. Production mensuelle pour la direction.', outils: 'Excel, Power BI', impact: 'Réduction du délai de reporting de 5 jours à 2 jours' },
            { id: 2, missionId: 1, titre: 'Budget annuel 2024', type: 'Budget', statut: 'livre', dateCreation: '2023-11-15', description: 'Élaboration complète du budget annuel avec prévisions mensuelles, par centre de coût et par activité.', outils: 'Excel, SAGE X3', impact: 'Budget validé par la direction, servant de référence pour le suivi budgétaire' },
            { id: 3, missionId: 1, titre: 'Modèle de coût de revient', type: 'Analyse des coûts', statut: 'livre', dateCreation: '2023-12-01', description: 'Développement d\'un modèle de calcul du coût de revient par produit intégrant coûts directs, indirects et frais généraux. Méthode des coûts complets.', outils: 'Excel, SAGE X3', impact: 'Identification de 3 produits à marge négative, permettant un ajustement tarifaire' },
            { id: 4, missionId: 1, titre: 'Implémentation SAGE X3', type: 'Système d\'information', statut: 'livre', dateCreation: '2024-01-15', description: 'Accompagnement de la mise en place du module financier SAGE X3 : paramétrage, migration des données, formation des utilisateurs.', outils: 'SAGE X3', impact: 'Réduction des erreurs de saisie de 40%, fiabilisation des données financières' },
            { id: 5, missionId: 1, titre: 'Analyse des marges par produit', type: 'Analyse financière', statut: 'recurrent', dateCreation: '2024-02-01', description: 'Analyse trimestrielle des marges par famille de produits et par client. Identification des axes d\'amélioration.', outils: 'Excel, Power BI', impact: 'Amélioration de la marge globale de 2.5 points' },
            { id: 6, missionId: 1, titre: 'Procédures SMQ ISO 9001 V2015', type: 'Qualité / SMQ', statut: 'livre', dateCreation: '2024-03-01', description: 'Rédaction et mise en place des procédures qualité conformes ISO 9001 V2015. Cartographie des processus, indicateurs qualité, audits internes.', outils: 'Pack Office, InDesign', impact: 'Certification ISO 9001 obtenue avec succès' },
            { id: 7, missionId: 1, titre: 'Pilotage inventaire et valorisation stock', type: 'Gestion des stocks', statut: 'recurrent', dateCreation: '2024-04-01', description: 'Organisation et supervision des inventaires physiques. Mise en place de contrôles internes pour la fiabilité des évaluations de stock.', outils: 'SAGE X3, Excel', impact: 'Écart d\'inventaire réduit de 8% à 1.5%' },
            { id: 8, missionId: 1, titre: 'Prévisions glissantes (Rolling Forecast)', type: 'Budget', statut: 'recurrent', dateCreation: '2024-06-01', description: 'Mise en œuvre d\'un processus de prévision agile avec actualisation trimestrielle des projections financières.', outils: 'Excel', impact: 'Amélioration de la précision des prévisions de 15%' },

            // RED PACK
            { id: 9, missionId: 2, titre: 'Outils de suivi opérationnel', type: 'Reporting', statut: 'livre', dateCreation: '2022-11-01', description: 'Conception et implémentation d\'outils personnalisés pour le suivi des activités opérationnelles : production, qualité, logistique.', outils: 'Excel, VBA', impact: 'Meilleure visibilité des performances opérationnelles' },
            { id: 10, missionId: 2, titre: 'Décomposition analytique des coûts', type: 'Analyse des coûts', statut: 'livre', dateCreation: '2022-12-01', description: 'Analyse détaillée des composants des coûts opérationnels : matières premières, main d\'œuvre, frais généraux. Identification des postes d\'optimisation.', outils: 'Excel', impact: 'Identification de 12% de coûts optimisables' },
            { id: 11, missionId: 2, titre: 'Budget annuel 2023', type: 'Budget', statut: 'livre', dateCreation: '2023-01-10', description: 'Élaboration du budget annuel en collaboration avec les départements production, commercial et logistique.', outils: 'Excel', impact: 'Budget servant de base au pilotage de l\'activité' },
            { id: 12, missionId: 2, titre: 'Reporting financier mensuel', type: 'Reporting', statut: 'recurrent', dateCreation: '2023-02-01', description: 'Production mensuelle de rapports financiers détaillés : compte de résultat analytique, suivi budgétaire, analyse des écarts.', outils: 'Excel, Power BI', impact: 'Reporting disponible à J+3 au lieu de J+10' },
            { id: 13, missionId: 2, titre: 'Analyse des écarts budget/réel', type: 'Analyse financière', statut: 'recurrent', dateCreation: '2023-03-01', description: 'Suivi mensuel des écarts entre prévisions et réalisations. Analyse des causes et recommandations correctives.', outils: 'Excel', impact: 'Réactivité accrue dans les décisions de gestion' },
            { id: 14, missionId: 2, titre: 'Pilotage inventaire physique', type: 'Gestion des stocks', statut: 'livre', dateCreation: '2023-06-01', description: 'Coordination des opérations d\'inventaire physique annuel. Rapprochement stock physique / stock théorique.', outils: 'Excel', impact: 'Inventaire réalisé en 2 jours au lieu de 5' },

            // Cabinet VECTEURS
            { id: 15, missionId: 3, titre: 'Business Plans clients', type: 'Étude / Conseil', statut: 'livre', dateCreation: '2021-11-01', description: 'Élaboration de business plans et études de faisabilité pour les clients du cabinet. Analyses de marché, projections financières, plans de financement.', outils: 'Excel, Pack Office', impact: 'Plusieurs projets financés grâce aux business plans' },
            { id: 16, missionId: 3, titre: 'Accompagnement ISO 9001 V2015', type: 'Qualité / SMQ', statut: 'livre', dateCreation: '2022-01-15', description: 'Accompagnement de clients dans leur démarche de certification ISO 9001. Diagnostic, rédaction des procédures, préparation aux audits.', outils: 'Pack Office', impact: 'Clients certifiés avec succès' },
            { id: 17, missionId: 3, titre: 'Rapports Supply Chain', type: 'Étude / Conseil', statut: 'livre', dateCreation: '2022-03-01', description: 'Élaboration de rapports d\'amélioration de la supply chain. Diagnostic des flux, identification des goulots, recommandations d\'optimisation.', outils: 'Excel, Pack Office', impact: 'Optimisation des délais de livraison pour les clients' },
            { id: 18, missionId: 3, titre: 'Plans d\'action développement territorial', type: 'Étude / Conseil', statut: 'livre', dateCreation: '2022-05-01', description: 'Études et élaboration de plans d\'action pour le développement territorial. Analyse socio-économique, diagnostic des potentialités.', outils: 'Pack Office', impact: 'Livrables validés par les parties prenantes' },

            // Communes
            { id: 19, missionId: 4, titre: 'Mémoire : Audit interne dans le secteur public', type: 'Recherche', statut: 'livre', dateCreation: '2020-07-01', description: 'Mémoire de recherche : "Les pratiques et la réalité de l\'audit interne au sein des établissements publics". Enquête terrain et analyse.', outils: 'Pack Office', impact: 'Mémoire validé avec mention' },
        ];

        // === COMPETENCES ===
        const competences = [
            { id: 1, nom: 'SAGE X3', categorie: 'ERP / SI', niveau: 5, description: 'Paramétrage module financier, migration données, administration' },
            { id: 2, nom: 'Power BI', categorie: 'BI / Reporting', niveau: 4, description: 'Création de dashboards interactifs, modélisation données, DAX' },
            { id: 3, nom: 'Excel & VBA', categorie: 'BI / Reporting', niveau: 5, description: 'Modélisation financière avancée, macros VBA, tableaux croisés dynamiques' },
            { id: 4, nom: 'Contrôle budgétaire', categorie: 'Contrôle de gestion', niveau: 5, description: 'Élaboration budgets, suivi écarts, rolling forecast' },
            { id: 5, nom: 'Calcul coût de revient', categorie: 'Contrôle de gestion', niveau: 5, description: 'Coûts complets, coûts variables, ABC, analyse des marges' },
            { id: 6, nom: 'Reporting financier', categorie: 'Contrôle de gestion', niveau: 5, description: 'Tableaux de bord, KPIs, reporting mensuel direction' },
            { id: 7, nom: 'ISO 9001 V2015', categorie: 'Qualité', niveau: 4, description: 'Mise en place SMQ, audits internes, cartographie processus' },
            { id: 8, nom: 'Analyse financière', categorie: 'Contrôle de gestion', niveau: 5, description: 'Rentabilité, BFR, trésorerie, ratios financiers' },
            { id: 9, nom: 'Gestion des stocks', categorie: 'Contrôle de gestion', niveau: 4, description: 'Inventaire, valorisation, contrôles internes stock' },
            { id: 10, nom: 'Pack Office', categorie: 'Outils', niveau: 5, description: 'Word, PowerPoint, Access' },
            { id: 11, nom: 'InDesign & Photoshop', categorie: 'Outils', niveau: 4, description: 'Mise en page de rapports, supports visuels' },
            { id: 12, nom: 'Management du risque', categorie: 'Qualité', niveau: 4, description: 'Cartographie des risques, plans d\'atténuation' },
            { id: 13, nom: 'Audit interne', categorie: 'Qualité', niveau: 4, description: 'Planification et conduite d\'audits internes' },
        ];

        // === INDICATEURS KPI ===
        const indicateurs = [
            { id: 1, missionId: 1, nom: 'Délai de clôture reporting', categorie: 'Performance', valeurAvant: '5 jours', valeurApres: '2 jours', unite: 'jours', tendance: 'baisse', description: 'Réduction du délai de production du reporting mensuel' },
            { id: 2, missionId: 1, nom: 'Écart d\'inventaire', categorie: 'Stock', valeurAvant: '8%', valeurApres: '1.5%', unite: '%', tendance: 'baisse', description: 'Réduction de l\'écart entre stock physique et théorique' },
            { id: 3, missionId: 1, nom: 'Erreurs de saisie financière', categorie: 'SI', valeurAvant: 'Fréquentes', valeurApres: '-40%', unite: '', tendance: 'baisse', description: 'Réduction des erreurs grâce à SAGE X3' },
            { id: 4, missionId: 1, nom: 'Marge globale', categorie: 'Rentabilité', valeurAvant: 'Réf.', valeurApres: '+2.5 pts', unite: 'points', tendance: 'hausse', description: 'Amélioration suite à l\'analyse des marges par produit' },
            { id: 5, missionId: 1, nom: 'Précision des prévisions', categorie: 'Budget', valeurAvant: 'Réf.', valeurApres: '+15%', unite: '%', tendance: 'hausse', description: 'Amélioration grâce au rolling forecast' },
            { id: 6, missionId: 1, nom: 'Certification ISO 9001', categorie: 'Qualité', valeurAvant: 'Non certifié', valeurApres: 'Certifié', unite: '', tendance: 'hausse', description: 'Obtention de la certification ISO 9001 V2015' },
            { id: 7, missionId: 2, nom: 'Délai de reporting', categorie: 'Performance', valeurAvant: 'J+10', valeurApres: 'J+3', unite: 'jours', tendance: 'baisse', description: 'Réduction du délai de production du reporting' },
            { id: 8, missionId: 2, nom: 'Coûts optimisables identifiés', categorie: 'Rentabilité', valeurAvant: '0%', valeurApres: '12%', unite: '%', tendance: 'hausse', description: 'Identification de postes de coûts optimisables' },
            { id: 9, missionId: 2, nom: 'Durée inventaire', categorie: 'Stock', valeurAvant: '5 jours', valeurApres: '2 jours', unite: 'jours', tendance: 'baisse', description: 'Optimisation du processus d\'inventaire physique' },
        ];

        this.save('missions', missions);
        this.save('livrables', livrables);
        this.save('competences', competences);
        this.save('indicateurs', indicateurs);
        this.save('initialized', true);
    }
};

ERP.initDemoData();

// ---- Sidebar ----
function renderSidebar(activePage) {
    const pages = [
        { id: 'dashboard', label: 'Tableau de bord', icon: '📊', href: 'index.html' },
        { id: 'missions', label: 'Missions', icon: '🏢', href: 'missions.html' },
        { id: 'livrables', label: 'Livrables', icon: '📋', href: 'livrables.html' },
        { id: 'indicateurs', label: 'Indicateurs KPI', icon: '🎯', href: 'indicateurs.html' },
        { id: 'competences', label: 'Compétences', icon: '🛠️', href: 'competences.html' },
        { id: 'documents', label: 'Documents & Modèles', icon: '📁', href: 'documents.html' },
        { id: 'synthese', label: 'Synthèse / Export', icon: '📄', href: 'synthese.html' },
    ];

    const nav = pages.map(p => `
        <a href="${p.href}" class="${activePage === p.id ? 'active' : ''}">
            <span class="icon">${p.icon}</span>
            <span>${p.label}</span>
        </a>
    `).join('');

    return `
    <div class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <h1>📊 CDG Portfolio</h1>
            <small>Issa Gueltaoui - Contrôleur de Gestion</small>
        </div>
        <nav>${nav}</nav>
        <div class="sidebar-footer">
            CDG Portfolio v1.0<br>
            <span style="font-size:11px">issagueltaoui@gmail.com</span>
        </div>
    </div>`;
}

// ---- Helpers ----
function getMissionName(id) {
    const m = ERP.getById('missions', id);
    return m ? m.entreprise : 'Inconnu';
}

function getMission(id) {
    return ERP.getById('missions', id);
}
