document.addEventListener('DOMContentLoaded', () => {
    // Elementos do DOM
    const featuredBooksContainer = document.getElementById('featuredBooks');
    const categoriesContainer = document.getElementById('categoriesContainer');
    const searchInput = document.getElementById('searchInput');
    const themeToggle = document.getElementById('themeToggle');

    let allBooks = [];

    // 1. Carregar dados do JSON
    fetch('js/books.json')
        .then(response => response.json())
        .then(data => {
            allBooks = data;
            renderFeaturedBooks(allBooks.slice(0, 3)); // Mostra os 3 primeiros como destaque
            renderCategories();
        })
        .catch(error => console.error('Erro ao carregar livros:', error));

    // 2. Função para renderizar livros em destaque
    function renderFeaturedBooks(books) {
        if (!featuredBooksContainer) return;
        
        featuredBooksContainer.innerHTML = books.map(book => `
            <div class="col">
                <div class="card h-100 shadow-sm border-0" style="border-top: 5px solid ${book.corCategoria}">
                    <img src="${book.capa}" class="card-img-top" alt="${book.titulo}" style="height: 250px; object-fit: cover;">
                    <div class="card-body">
                        <h5 class="card-title">${book.titulo}</h5>
                        <p class="card-text text-muted">${book.autor}</p>
                        <span class="badge" style="background-color: ${book.corCategoria}">${book.categoria}</span>
                    </div>
                    <div class="card-footer bg-transparent border-0">
                        <a href="detalhes.html?id=${book.id}" class="btn btn-outline-primary w-100">Ver Detalhes</a>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 3. Função para renderizar categorias (usando cores únicas)
    function renderCategories() {
        if (!categoriesContainer) return;

        // Extrai categorias únicas
        const categories = [...new Set(allBooks.map(book => book.categoria))];
        
        categoriesContainer.innerHTML = categories.map(cat => {
            // Encontra a cor associada à categoria no primeiro livro encontrado
            const color = allBooks.find(b => b.categoria === cat).corCategoria;
            return `
                <div class="col-6 col-md-3">
                    <div class="category-card" style="background-color: ${color}">
                        <i class="bi bi-folder-fill fs-4"></i><br>
                        ${cat}
                    </div>
                </div>
            `;
        }).join('');
    }

    // 4. Sistema de Pesquisa Dinâmica
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = allBooks.filter(book => 
                book.titulo.toLowerCase().includes(term) || 
                book.autor.toLowerCase().includes(term)
            );
            
            // Se estivermos na página inicial, atualiza os destaques
            if (featuredBooksContainer) {
                renderFeaturedBooks(filtered.slice(0, 3));
            }
        });
    }

    // 5. Modo Escuro
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', newTheme);
            
            // Alterar ícone
            themeToggle.innerHTML = newTheme === 'dark' 
                ? '<i class="bi bi-sun-fill"></i>' 
                : '<i class="bi bi-moon-stars-fill"></i>';
                
            localStorage.setItem('theme', newTheme);
        });

        // Verificar preferência salva
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.body.setAttribute('data-theme', savedTheme);
            themeToggle.innerHTML = savedTheme === 'dark' 
                ? '<i class="bi bi-sun-fill"></i>' 
                : '<i class="bi bi-moon-stars-fill"></i>';
        }
    }

        // ... (código anterior) ...

    // 6. Lógica da Página de Detalhes
    const bookDetailsContainer = document.getElementById('bookDetailsContainer');
    
    if (bookDetailsContainer) {
        // Captura o ID do livro na URL (ex: detalhes.html?id=1)
        const params = new URLSearchParams(window.location.search);
        const bookId = parseInt(params.get('id'));

        if (bookId) {
            fetch('js/books.json')
                .then(response => response.json())
                .then(data => {
                    const book = data.find(b => b.id === bookId);
                    if (book) {
                        renderBookDetails(book);
                    } else {
                        bookDetailsContainer.innerHTML = '<p class="text-center text-danger">Livro não encontrado.</p>';
                    }
                });
        }
    }

    function renderBookDetails(book) {
        if (!bookDetailsContainer) return;

        // Verifica se já está nos favoritos
        const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const isFavorite = favorites.includes(book.id);
        const heartIcon = isFavorite ? 'bi-heart-fill text-danger' : 'bi-heart';

        bookDetailsContainer.innerHTML = `
            <div class="col-md-4 text-center">
                <img src="${book.capa}" class="img-fluid rounded shadow mb-3" alt="${book.titulo}" style="max-height: 400px;">
            </div>
            <div class="col-md-8">
                <span class="badge mb-2" style="background-color: ${book.corCategoria}">${book.categoria}</span>
                <h1 class="display-5 fw-bold">${book.titulo}</h1>
                <h4 class="text-muted">por ${book.autor}</h4>
                <p class="lead mt-3">${book.descricao}</p>
                <ul class="list-unstyled">
                    <li><strong>Ano:</strong> ${book.ano}</li>
                    <li><strong>Disponibilidade:</strong> ${book.disponivel ? '<span class="text-success">Disponível</span>' : '<span class="text-danger">Indisponível</span>'}</li>
                </ul>
                
                <div class="d-grid gap-2 d-md-block mt-4">
                    <button class="btn btn-primary btn-lg" onclick="openPdf('${book.pdf}')">
                        <i class="bi bi-eye"></i> Ler Online
                    </button>
                    ${book.disponivel ? `
                    <a href="${book.pdf}" download class="btn btn-outline-success btn-lg">
                        <i class="bi bi-download"></i> Download PDF
                    </a>` : ''}
                    <button class="btn btn-outline-danger btn-lg" id="favBtn" onclick="toggleFavorite(${book.id})">
                        <i class="bi ${heartIcon}"></i> ${isFavorite ? 'Remover dos Favoritos' : 'Adicionar aos Favoritos'}
                    </button>
                </div>
            </div>
        `;
    }

    // Função para abrir o PDF
    window.openPdf = function(pdfPath) {
        const viewer = document.getElementById('pdfViewerSection');
        const frame = document.getElementById('pdfFrame');
        frame.src = pdfPath;
        viewer.classList.remove('d-none');
        viewer.scrollIntoView({ behavior: 'smooth' });
    };

    // Função para gerir Favoritos
    window.toggleFavorite = function(id) {
        let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const btn = document.getElementById('favBtn');
        
        if (favorites.includes(id)) {
            favorites = favorites.filter(favId => favId !== id);
            btn.innerHTML = '<i class="bi bi-heart"></i> Adicionar aos Favoritos';
            btn.classList.replace('btn-danger', 'btn-outline-danger');
        } else {
            favorites.push(id);
            btn.innerHTML = '<i class="bi bi-heart-fill text-danger"></i> Remover dos Favoritos';
            btn.classList.replace('btn-outline-danger', 'btn-danger');
        }
        
        localStorage.setItem('favorites', JSON.stringify(favorites));
    };

        // ... (código anterior) ...

    // 7. Lógica da Página de Catálogo
    const catalogContainer = document.getElementById('catalogContainer');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchCatalog = document.getElementById('searchCatalog');
    const noResults = document.getElementById('noResults');

    if (catalogContainer) {
        let currentBooks = [];

        fetch('js/books.json')
            .then(response => response.json())
            .then(data => {
                currentBooks = data;
                
                // Preencher o select de categorias
                const categories = [...new Set(data.map(book => book.categoria))];
                categories.forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat;
                    option.textContent = cat;
                    categoryFilter.appendChild(option);
                });

                renderCatalog(currentBooks);
            });

        // Função de renderização do catálogo
        function renderCatalog(books) {
            if (books.length === 0) {
                catalogContainer.innerHTML = '';
                noResults.classList.remove('d-none');
                return;
            }
            
            noResults.classList.add('d-none');
            catalogContainer.innerHTML = books.map(book => `
                <div class="col">
                    <div class="card h-100 shadow-sm border-0" style="border-left: 5px solid ${book.corCategoria}">
                        <img src="${book.capa}" class="card-img-top" alt="${book.titulo}" style="height: 200px; object-fit: cover;">
                        <div class="card-body">
                            <h5 class="card-title text-truncate">${book.titulo}</h5>
                            <p class="card-text small text-muted">${book.autor}</p>
                            <span class="badge" style="background-color: ${book.corCategoria}">${book.categoria}</span>
                        </div>
                        <div class="card-footer bg-transparent border-0">
                            <a href="detalhes.html?id=${book.id}" class="btn btn-sm btn-outline-primary w-100">Ver Detalhes</a>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        // Evento de filtro por categoria
        categoryFilter.addEventListener('change', () => {
            const selectedCat = categoryFilter.value;
            const term = searchCatalog.value.toLowerCase();
            
            const filtered = currentBooks.filter(book => {
                const matchCat = selectedCat === 'all' || book.categoria === selectedCat;
                const matchTerm = book.titulo.toLowerCase().includes(term) || book.autor.toLowerCase().includes(term);
                return matchCat && matchTerm;
            });
            
            renderCatalog(filtered);
        });

        // Evento de pesquisa no catálogo
        searchCatalog.addEventListener('input', () => {
            const term = searchCatalog.value.toLowerCase();
            const selectedCat = categoryFilter.value;

            const filtered = currentBooks.filter(book => {
                const matchCat = selectedCat === 'all' || book.categoria === selectedCat;
                const matchTerm = book.titulo.toLowerCase().includes(term) || book.autor.toLowerCase().includes(term);
                return matchCat && matchTerm;
            });

            renderCatalog(filtered);
        });
    }
});