document.addEventListener('DOMContentLoaded', () => {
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

    let allBooks = [];
    fetch('js/books.json')
        .then(response => response.json())
        .then(data => {
            allBooks = data;
            initHomePage();
            initCatalogPage();
            initDetailsPage();
            initAcademicPage();
        })
        .catch(error => console.error('Erro ao carregar livros:', error));

    // --- 2. PÁGINA INICIAL ---
    function initHomePage() {
        const featuredContainer = document.getElementById('featuredBooks');
        const categoriesContainer = document.getElementById('categoriesContainer');
        const searchInput = document.getElementById('searchInput');

        if (!featuredContainer && !categoriesContainer) return;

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
            if (searchInput) {
                searchInput.addEventListener('input', (e) => {
                    const term = e.target.value.toLowerCase();
                    const filtered = allBooks.filter(b => b.titulo.toLowerCase().includes(term) || b.autor.toLowerCase().includes(term));
                    renderFeatured(filtered);
                });
            }
        }

        if (categoriesContainer) {
            const categories = [...new Set(allBooks.map(book => book.categoria))];
            categoriesContainer.innerHTML = categories.map(cat => {
                const color = allBooks.find(b => b.categoria === cat).corCategoria;
                return `<div class="col-6 col-md-3"><div class="category-card" style="background-color: ${color}"><i class="bi bi-folder-fill fs-4"></i><br>${cat}</div></div>`;
            }).join('');
        }
    }

    // --- 3. CATÁLOGO GERAL ---
    function initCatalogPage() {
        const catalogContainer = document.getElementById('catalogContainer');
        const categoryFilter = document.getElementById('categoryFilter');
        const searchCatalog = document.getElementById('searchCatalog');
        const noResults = document.getElementById('noResults');

        if (!catalogContainer) return;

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
        renderCatalog(allBooks);
    }

    // --- 4. DETALHES DO LIVRO ---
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
                        <button class="btn btn-primary btn-lg" onclick="openPdf('${book.pdf}')"><i class="bi bi-eye"></i> Ler Online</button>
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

    // --- 5. BIBLIOTECA ACADÉMICA (MELHORADA) ---
    function initAcademicPage() {
        const container = document.getElementById('academicContainer');
        const searchInput = document.getElementById('academicSearch');
        const resultCount = document.getElementById('resultCount');
        const noResults = document.getElementById('noResults');
        
        if (!container) return;

        let currentType = 'all';
        const academicBooks = allBooks.filter(book => book.categoria === 'Académico');

        window.filterAcademicType = function(type) {
            currentType = type;
            document.querySelectorAll('.nav-pills .nav-link').forEach(btn => {
                btn.classList.remove('active');
                if(btn.textContent.includes(type === 'all' ? 'Todos' : type)) {
                    btn.classList.add('active');
                }
            });
            applyAcademicFilters();
        };

        const applyAcademicFilters = () => {
            const term = searchInput.value.toLowerCase();
            const filtered = academicBooks.filter(book => {
                const matchType = currentType === 'all' || book.tipo === currentType;
                const matchTerm = book.titulo.toLowerCase().includes(term) || 
                                  book.autor.toLowerCase().includes(term) ||
                                  book.descricao.toLowerCase().includes(term);
                return matchType && matchTerm;
            });
            renderAcademicList(filtered);
        };

        const renderAcademicList = (books) => {
            if (books.length === 0) {
                container.innerHTML = '';
                noResults.classList.remove('d-none');
                resultCount.textContent = '0 recursos';
                return;
            }
            
            noResults.classList.add('d-none');
            resultCount.textContent = `${books.length} recurso(s)`;

            container.innerHTML = books.map(book => `
                <div class="card academic-card border-0 shadow-sm p-3">
                    <div class="row g-0 align-items-center">
                        <div class="col-md-2 text-center">
                            <i class="bi bi-file-earmark-pdf fs-1" style="color: ${book.corCategoria}"></i>
                            <div class="small text-muted mt-1">${book.tipo}</div>
                        </div>
                        <div class="col-md-8">
                            <h5 class="mb-1">${book.titulo}</h5>
                            <p class="text-muted mb-2 small"><i class="bi bi-person"></i> ${book.autor} | <i class="bi bi-calendar"></i> ${book.ano}</p>
                            <p class="mb-2 small">${book.descricao.substring(0, 150)}...</p>
                            <span class="badge bg-light text-dark border">${book.subCategoria}</span>
                        </div>
                        <div class="col-md-2 text-end">
                            <button class="btn btn-sm btn-outline-primary mb-2 w-100" onclick="openPdf('${book.pdf}')">Ler PDF</button>
                            <button class="btn btn-sm btn-outline-danger w-100" onclick="toggleFavorite(${book.id})">
                                <i class="bi bi-heart"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
        };

        searchInput.addEventListener('input', applyAcademicFilters);
        renderAcademicList(academicBooks);
    }

    // --- FUNÇÕES GLOBAIS ---
    window.toggleFavorite = function(id) {
        let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
        const btn = document.getElementById('favBtn');
        if (favorites.includes(id)) {
            favorites = favorites.filter(favId => favId !== id);
            if(btn) {
                btn.innerHTML = '<i class="bi bi-heart"></i> Favoritar';
                btn.className = 'btn btn-outline-danger btn-lg';
            }
        } else {
            favorites.push(id);
            if(btn) {
                btn.innerHTML = '<i class="bi bi-heart-fill"></i> Remover';
                btn.className = 'btn btn-danger btn-lg';
            }
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
    };

    // --- LEITOR PDF.JS ---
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
            var renderContext = { canvasContext: canvas.getContext('2d'), viewport: viewport };
            var renderTask = page.render(renderContext);
            renderTask.promise.then(function() {
                pageRendering = false;
                if (pageNumPending !== null) { renderPage(pageNumPending); pageNumPending = null; }
            });
        });
        document.getElementById('page_num').textContent = num;
    }

        // --- 6. PAINEL DE ADMINISTRAÇÃO ---
    function initAdminPanel() {
        const tableBody = document.getElementById('adminTableBody');
        const bookForm = document.getElementById('bookForm');
        const btnSave = document.getElementById('btnSave');
        const btnCancel = document.getElementById('btnCancel');
        
        if (!tableBody) return;

        // Carregar livros do localStorage se existirem, senão usa o allBooks
        let adminBooks = JSON.parse(localStorage.getItem('adminBooks')) || allBooks;

        const renderAdminTable = () => {
            tableBody.innerHTML = adminBooks.map(book => `
                <tr>
                    <td><div style="width: 40px; height: 60px; background-color: ${book.corCategoria}; border-radius: 4px;"></div></td>
                    <td>${book.titulo}</td>
                    <td>${book.autor}</td>
                    <td><span class="badge" style="background-color: ${book.corCategoria}">${book.categoria}</span></td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary me-1" onclick="editBook(${book.id})"><i class="bi bi-pencil"></i></button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteBook(${book.id})"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>
            `).join('');
            document.getElementById('totalBooks').textContent = `${adminBooks.length} livros`;
        };

        // Salvar ou Atualizar Livro
        bookForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const id = document.getElementById('bookId').value;
            const newBook = {
                id: id ? parseInt(id) : Date.now(), // Gera ID único se for novo
                titulo: document.getElementById('inputTitle').value,
                autor: document.getElementById('inputAuthor').value,
                categoria: document.getElementById('inputCategory').value,
                corCategoria: document.getElementById('inputColor').value,
                ano: parseInt(document.getElementById('inputYear').value),
                pdf: document.getElementById('inputPdf').value,
                descricao: document.getElementById('inputDesc').value,
                capa: "img/capas/default.jpg", // Imagem padrão para simplificar
                disponivel: true,
                tipo: document.getElementById('inputCategory').value === 'Académico' ? 'Manual' : 'Livro'
            };

            if (id) {
                const index = adminBooks.findIndex(b => b.id == id);
                adminBooks[index] = newBook;
            } else {
                adminBooks.push(newBook);
            }

            localStorage.setItem('adminBooks', JSON.stringify(adminBooks));
            resetForm();
            renderAdminTable();
            alert('Livro salvo com sucesso! Use o botão "Exportar JSON" para atualizar o site.');
        });

        // Funções Globais para Edição e Exclusão
        window.editBook = function(id) {
            const book = adminBooks.find(b => b.id === id);
            if (book) {
                document.getElementById('bookId').value = book.id;
                document.getElementById('inputTitle').value = book.titulo;
                document.getElementById('inputAuthor').value = book.autor;
                document.getElementById('inputCategory').value = book.categoria;
                document.getElementById('inputColor').value = book.corCategoria;
                document.getElementById('inputYear').value = book.ano;
                document.getElementById('inputPdf').value = book.pdf;
                document.getElementById('inputDesc').value = book.descricao;
                
                btnSave.textContent = 'Atualizar Livro';
                btnCancel.style.display = 'inline-block';
            }
        };

        window.deleteBook = function(id) {
            if(confirm('Tem a certeza que deseja remover este livro?')) {
                adminBooks = adminBooks.filter(b => b.id !== id);
                localStorage.setItem('adminBooks', JSON.stringify(adminBooks));
                renderAdminTable();
            }
        };

        btnCancel.addEventListener('click', resetForm);

        function resetForm() {
            bookForm.reset();
            document.getElementById('bookId').value = '';
            btnSave.textContent = 'Adicionar Livro';
            btnCancel.style.display = 'none';
        }

        renderAdminTable();
    }

    // Função para exportar o JSON atualizado
    window.exportJSON = function() {
        const adminBooks = JSON.parse(localStorage.getItem('adminBooks')) || allBooks;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(adminBooks, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "books.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    // Chamar o painel se estiver na página admin
    initAdminPanel();

    document.getElementById('prevPage')?.addEventListener('click', () => { if (pageNum <= 1) return; pageNum--; renderPage(pageNum); });
    document.getElementById('nextPage')?.addEventListener('click', () => { if (!pdfDoc || pageNum >= pdfDoc.numPages) return; pageNum++; renderPage(pageNum); });
    document.getElementById('zoomIn')?.addEventListener('click', () => { scale += 0.25; renderPage(pageNum); });
    document.getElementById('zoomOut')?.addEventListener('click', () => { if (scale <= 0.5) return; scale -= 0.25; renderPage(pageNum); });
});