document.addEventListener('DOMContentLoaded', function () {

    // Remplissage des comptes récents
    chrome.runtime.sendMessage({ action: "listAccounts" }, (response) => {
        if (response && response.ok) {
            console.log("Account items:", response.items);
            const accountsList = document.getElementById('passwordsSection');
            response.items.forEach(item => {
                const accountItem = document.createElement('div');
                accountItem.className = 'password-item';
                accountItem.innerHTML = `
                    <div class="site-icon">${item.siteName.charAt(0).toUpperCase()}</div>
                    <div class="password-info">
                        <div class="site-name">${item.siteName}</div>
                        <div class="username">${item.username}</div>
                    </div>
                    <div class="password-actions">
                        <button class="action-btn copy" data-id="${item.id}">📋</button>
                        <button class="action-btn edit">✏️</button>
                    </div>
                `;

                accountsList.appendChild(accountItem);
            });
        } else {
            console.error('Erreur lors de la récupération des comptes:', response);
        }
    });

    // Gestion de la recherche
    const searchInput = document.getElementById('searchInput');
    const passwordItems = document.querySelectorAll('.password-item');

    searchInput.addEventListener('input', function () {
        const query = this.value.toLowerCase();
        passwordItems.forEach(item => {
            const siteName = item.querySelector('.site-name').textContent.toLowerCase();
            const username = item.querySelector('.username').textContent.toLowerCase();

            if (siteName.includes(query) || username.includes(query)) {
                item.style.display = 'flex';
            } else {
                item.style.display = 'none';
            }
        });
    });

    // Gestion des boutons
    document.getElementById('addAccountBtn').addEventListener('click', () => {
        console.log('Ajouter un nouveau mot de passe');
        this.location.href = 'add-account.html';
    });

    document.getElementById('generateBtn').addEventListener('click', () => {
        console.log('Générer un mot de passe');
        // Ici vous ouvririez le générateur
    });

    document.getElementById('lockBtn').addEventListener('click', () => {
        console.log('Verrouiller l\'extension');
        // Ici vous verrouilleriez l'extension
    });

    document.getElementById('settingsBtn').addEventListener('click', () => {
        console.log('Ouvrir les paramètres');
        // Ici vous ouvririez la page d'options
        chrome.runtime.openOptionsPage();
    });

    // Gestion des actions sur les mots de passe
    document.querySelectorAll('.action-btn.copy').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.getAttribute('data-id');
            chrome.runtime.sendMessage(
                {
                    action: "getPassword",
                    data: {
                        id: id,
                    }
                },
                (response) => {
                    if (response && response.password) {
                        navigator.clipboard.writeText(response.password).then(() => {
                            console.log("Mot de passe copié !");
                            const originalText = btn.textContent;
                            btn.textContent = '✅';
                            setTimeout(() => {
                                btn.textContent = originalText;
                            }, 1000);
                        });
                    } else {
                        console.error("Impossible de récupérer le mot de passe");
                    }
                }
            );
        });
    });

    document.querySelectorAll('.action-btn.edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            console.log('Modifier le mot de passe');
            // Ici vous ouvririez un formulaire d'édition
        });
    });

    // Clic sur un élément de la liste
    document.querySelectorAll('.password-item').forEach(item => {
        item.addEventListener('click', () => {
            const siteName = item.querySelector('.site-name').textContent;
            console.log(`Auto-remplir pour ${siteName}`);
            // Ici vous déclencheriez l'auto-remplissage
        });
    });
});
