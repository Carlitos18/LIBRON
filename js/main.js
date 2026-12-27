document.addEventListener('DOMContentLoaded', () => {
    // Elementos Globais
    const themeToggle = document.getElementById('themeToggle');
    
    // --- 1. MODO ESCURO ---
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.body.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.body.setAttribute('data-theme', newTheme);
            themeToggle.innerHTML = newTheme === 'dark' 
                ? '<i class="bi bi-sun-fill"></i>' 
                : '<i class="bi bi-moon-stars-fill"></i>';
            localStorage.setItem('theme', newTheme);
        });

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.body.setAttribute('data-theme', savedTheme);
            themeToggle.innerHTML = savedTheme === 'dark' 
                ? '<i class="bi bi-sun-fill"></i>' 
                : '<i class="bi bi-moon-stars-fill"></i>';
        }
    }

    // Carregar dados dos livros uma única vez
    let allBooks = [];
    fetch('js/books.json')
        .then(response => response.json())
        .then(data => {
            allBooks = data;
            initHomePage();
            initCatalogPage();
            initDetailsPage();
        })
        .catch(error => console.error('Erro ao carregar livros:', error));

    // --- 2. PÁGINA INICIAL ---
    function initHomePage() {
        const featuredContainer = document.getElementById('featuredBooks');
        const categoriesContainer = document.getElementById('categoriesContainer');
        const searchInput = document.getElementById('searchInput');

        if (!featuredContainer && !categoriesContainer) return;

        // Renderizar Destaques
        if (featuredContainer) {
            const renderFeatured = (books) => {
                featuredContainer.innerHTML = books.slice(0, 3).map(book => `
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
            };
            renderFeatured(allBooks);

            // Pesquisa na Home
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    const term = e.target.value.toLowerCase();
                    const filtered = allBooks.filter(b => b.titulo.toLowerCase().includes(term) || b.autor.toLowerCase().includes(term));
                    renderFeatured(filtered);
                });
            }
        }

        // Renderizar Categorias
        if (categoriesContainer) {
            const categories = [...new Set(allBooks.map(book => book.categoria))];
            categoriesContainer.innerHTML = categories.map(cat => {
                const color = allBooks.find(b => b.categoria === cat).corCategoria;
                return `
                    <div class="col-6 col-md-3">
                        <div class="category-card" style="background-color: ${color}">
                            <i class="bi bi-folder-fill fs-4"></i><br>${cat}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // --- 3. PÁGINA DE CATÁLOGO ---
    function initCatalogPage() {
        const catalogContainer = document.getElementById('catalogContainer');
        const categoryFilter = document.getElementById('categoryFilter');
        const searchCatalog = document.getElementById('searchCatalog');
        const noResults = document.getElementById('noResults');

        if (!catalogContainer) return;

        // Preencher Filtro de Categorias
        const categories = [...new Set(allBooks.map(book => book.categoria))];
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categoryFilter.appendChild(option);
        });

        const renderCatalog = (books) => {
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
        };

        const filterBooks = () => {
            const selectedCat = categoryFilter.value;
            const term = searchCatalog.value.toLowerCase();
            const filtered = allBooks.filter(book => {
                const matchCat = selectedCat === 'all' || book.categoria === selectedCat;
                const matchTerm = book.titulo.toLowerCase().includes(term) || book.autor.toLowerCase().includes(term);
                return matchCat && matchTerm;
            });
            renderCatalog(filtered);
        };

        categoryFilter.addEventListener('change', filterBooks);
        searchCatalog.addEventListener('input', filterBooks);
        
        // Render inicial
        renderCatalog(allBooks);
    }

    // --- 4. PÁGINA DE DETALHES E LEITOR PDF ---
    function initDetailsPage() {
        const bookDetailsContainer = document.getElementById('bookDetailsContainer');
        if (!bookDetailsContainer) return;

        const params = new URLSearchParams(window.location.search);
        const bookId = parseInt(params.get('id'));
        const book = allBooks.find(b => b.id === bookId);

        if (book) {
            const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
            const isFavorite = favorites.includes(book.id);
            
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
                        ${book.disponivel ? `<a href="${book.pdf}" download class="btn btn-outline-success btn-lg"><i class="bi bi-download"></i> Download</a>` : ''}
                        <button class="btn ${isFavorite ? 'btn-danger' : 'btn-outline-danger'} btn-lg" id="favBtn" onclick="toggleFavorite(${book.id})">
                            <i class="bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}"></i> ${isFavorite ? 'Remover' : 'Favoritar'}
                        </button>
                    </div>
                </div>
            `;
        } else {
            bookDetailsContainer.innerHTML = '<p class="text-center text-danger">Livro não encontrado.</p>';
        }
    }

    // Funções Globais (acessíveis pelo HTML)
    window.toggleFavorite = function(id) {
        let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const btn = document.getElementById('favBtn');
        
        if (favorites.includes(id)) {
            favorites = favorites.filter(favId => favId !== id);
            btn.innerHTML = '<i class="bi bi-heart"></i> Favoritar';
            btn.className = 'btn btn-outline-danger btn-lg';
        } else {
            favorites.push(id);
            btn.innerHTML = '<i class="bi bi-heart-fill"></i> Remover';
            btn.className = 'btn btn-danger btn-lg';
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
    };

    // --- LÓGICA DO LEITOR PDF.JS ---
    let pdfDoc = null, pageNum = 1, pageRendering = false, pageNumPending = null, scale = 1.5;
    const canvas = document.getElementById('the-canvas');
    
    window.openPdf = function(pdfPath) {
        const viewer = document.getElementById('pdfViewerSection');
        if (!viewer) return;
        
        viewer.classList.remove('d-none');
        
        pdfjsLib.getDocument(pdfPath).promise.then(function(pdfDoc_) {
            pdfDoc = pdfDoc_;
            document.getElementById('page_count').textContent = pdfDoc.numPages;
            renderPage(pageNum);
            viewer.scrollIntoView({ behavior: 'smooth' });
        });
    };

    function renderPage(num) {
        pageRendering = true;
        if (!pdfDoc) return;

        pdfDoc.getPage(num).then(function(page) {
            var viewport = page.getViewport({scale: scale});
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            var renderContext = {
                canvasContext: canvas.getContext('2d'),
                viewport: viewport
            };
            var renderTask = page.render(renderContext);

            renderTask.promise.then(function() {
                pageRendering = false;
                if (pageNumPending !== null) {
                    renderPage(pageNumPending);
                    pageNumPending = null;
                }
            });
        });
        document.getElementById('page_num').textContent = num;
    }

    // Event Listeners do Leitor
    document.getElementById('prevPage')?.addEventListener('click', () => {
        if (pageNum <= 1) return;
        pageNum--;
        renderPage(pageNum);
    });

    document.getElementById('nextPage')?.addEventListener('click', () => {
        if (!pdfDoc || pageNum >= pdfDoc.numPages) return;
        pageNum++;
        renderPage(pageNum);
    });

    document.getElementById('zoomIn')?.addEventListener('click', () => {
        scale += 0.25;
        renderPage(pageNum);
    });

    document.getElementById('zoomOut')?.addEventListener('click', () => {
        if (scale <= 0.5) return;
        scale -= 0.25;
        renderPage(pageNum);
    });

        // --- 5. PÁGINA BIBLIOTECA ACADÉMICA ---
    function initAcademicPage() {
        const container = document.getElementById('academicContainer');
        const typeFilter = document.getElementById('academicTypeFilter');
        const searchInput = document.getElementById('academicSearch');

        if (!container) return;

        const academicBooks = allBooks.filter(book => book.categoria === 'Académico');

        const renderAcademic = (books) => {
            if (books.length === 0) {
                container.innerHTML = '<p class="text-center text-muted">Nenhum material académico encontrado.</p>';
                return;
            }
            
            container.innerHTML = books.map(book => `
                <div class="col">
                    <div class="card h-100 border-0 shadow-sm">
                        <div class="card-header text-white" style="background-color: ${book.corCategoria}">
                            <small><i class="bi bi-file-earmark-text"></i> ${book.tipo || 'Recurso'}</small>
                        </div>
                        <div class="card-body">
                            <h5 class="card-title">${book.titulo}</h5>
                            <p class="card-text text-muted small">${book.autor} • ${book.ano}</p>
                            <p class="card-text">${book.descricao}</p>
                            <span class="badge bg-secondary">${book.subCategoria}</span>
                        </div>
                        <div class="card-footer bg-transparent border-0 d-flex justify-content-between">
                            <button class="btn btn-sm btn-outline-dark" onclick="openPdf('${book.pdf}')">Ler Agora</button>
                            <button class="btn btn-sm btn-outline-danger" onclick="toggleFavorite(${book.id})">
                                <i class="bi bi-heart"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        };

        const filterAcademic = () => {
            const type = typeFilter.value;
            const term = searchInput.value.toLowerCase();
            
            const filtered = academicBooks.filter(book => {
                const matchType = type === 'all' || book.tipo === type;
                const matchTerm = book.titulo.toLowerCase().includes(term) || book.descricao.toLowerCase().includes(term);
                return matchType && matchTerm;
            });
            renderAcademic(filtered);
        };

        typeFilter.addEventListener('change', filterAcademic);
        searchInput.addEventListener('input', filterAcademic);
        
        renderAcademic(academicBooks);
    }

    // Chamar a função quando os dados estiverem prontos
    // (Certifique-se de chamar initAcademicPage() dentro do .then do fetch)
});