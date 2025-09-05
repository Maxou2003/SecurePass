document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('accountForm');

    form.addEventListener('submit', function (event) {
        event.preventDefault(); // Empêche le rechargement de la page

        const siteName = this.querySelector('#site-name').value;
        const username = this.querySelector('#username').value;
        const password = this.querySelector('#password').value;
        const domain = this.querySelector('#domain').value;

        // Envoyer les données au backend ou à l'API
        chrome.runtime.sendMessage({
            action: "addAccount",
            data: {
                siteName: siteName,
                username: username,
                password: password,
                domain: domain
            }
        }, function (response) {
            if (response && response.ok) {
                console.log('Compte ajouté avec succès');
                window.location.href = 'popup.html'; // Rediriger vers la page principale
            } else {
                console.error('Erreur lors de l\'ajout du compte');
            }
        });
    });
});