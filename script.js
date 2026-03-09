document.addEventListener('DOMContentLoaded', function() {
    // ============================================
    // 1. ELEMENT SELECTORS
    // ============================================
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const sections = document.querySelectorAll('section[id]');
    const galeriGrid = document.getElementById('galeri-grid');
    const uploadArea = document.getElementById('uploadArea');
    const uploadPreview = document.getElementById('uploadPreview');
    const fotoUpload = document.getElementById('foto-upload');
    const pilihFotoBtn = document.getElementById('pilihFotoBtn');
    const captionInput = document.getElementById('caption');
    const tambahBtn = document.getElementById('tambah-foto-btn');
    const heartIcon = document.querySelector('.heart-icon');
    const heartBeat = document.querySelector('.heart-beat');

    // ============================================
    // 2. DATA STORAGE with localStorage
    // ============================================
    let memories = [];

    function loadMemories() {
        const stored = localStorage.getItem('galeriMemories');
        if (stored) {
            try {
                memories = JSON.parse(stored);
            } catch (e) {
                console.error('Gagal memuat data:', e);
                memories = [];
            }
        } else {
            // Contoh foto awal
            memories = [
                { src: 'https://images.unsplash.com/photo-1518568814500-bf0f8d125f46?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', caption: 'Hari pertama kita berbicara di perpustakaan.' },
                { src: 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', caption: 'Jalan sore pertama kali bersama.' },
                { src: 'https://images.unsplash.com/photo-1511988617509-a57c8a288659?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', caption: 'Acara sekolah yang kita ikuti bersama.' },
                { src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', caption: 'Liburan pertama kita ke taman kota.' },
                { src: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', caption: 'Ulang tahun pertamaku yang kamu rayakan.' }
            ];
            saveMemories();
        }
        renderGallery();
    }

    function saveMemories() {
        localStorage.setItem('galeriMemories', JSON.stringify(memories));
    }

    function renderGallery() {
        galeriGrid.innerHTML = '';
        memories.forEach((memory, index) => {
            addPhotoToGallery(memory.src, memory.caption, index);
        });
    }

    function addPhotoToGallery(src, caption, index) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.dataset.index = index;

        const frame = document.createElement('div');
        frame.className = 'photo-frame';

        const img = document.createElement('img');
        img.src = src;
        img.alt = 'Kenangan';

        const captionDiv = document.createElement('div');
        captionDiv.className = 'photo-caption';
        captionDiv.innerHTML = `<p>${caption}</p>`;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
        deleteBtn.setAttribute('aria-label', 'Hapus foto');
        deleteBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            deletePhoto(index);
        });

        frame.appendChild(img);
        frame.appendChild(deleteBtn);
        card.appendChild(frame);
        card.appendChild(captionDiv);
        galeriGrid.appendChild(card);
    }

    function deletePhoto(index) {
        if (confirm('Hapus kenangan ini?')) {
            memories.splice(index, 1);
            saveMemories();
            renderGallery();
        }
    }

    // ============================================
    // 3. FUNGSI KOMPRESI GAMBAR
    // ============================================
    function compressImage(file, callback) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const img = new Image();
            img.src = e.target.result;
            img.onload = () => {
                // Tentukan ukuran maksimal (misal lebar 800px)
                const MAX_WIDTH = 800;
                const MAX_HEIGHT = 800;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height *= MAX_WIDTH / width;
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width *= MAX_HEIGHT / height;
                        height = MAX_HEIGHT;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Kompresi ke format JPEG dengan kualitas 80%
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
                callback(compressedBase64);
            };
        };
    }

    // ============================================
    // 4. UPLOAD PHOTO dengan Kompresi
    // ============================================
    uploadArea.addEventListener('click', () => {
        fotoUpload.click();
    });

    pilihFotoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fotoUpload.click();
    });

    fotoUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // Cek ukuran file asli (opsional, bisa diperbesar)
            if (file.size > 10 * 1024 * 1024) { // 10MB
                alert('Ukuran file maksimal 10MB sebelum kompresi');
                this.value = '';
                return;
            }

            // Tampilkan preview langsung (file asli)
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadPreview.innerHTML = '';
                const img = document.createElement('img');
                img.src = e.target.result;
                img.className = 'preview-image';
                uploadPreview.appendChild(img);
                uploadPreview.classList.add('has-image');
            };
            reader.readAsDataURL(file);
        }
    });

    // Drag & drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            if (file.size > 10 * 1024 * 1024) {
                alert('Ukuran file maksimal 10MB sebelum kompresi');
                return;
            }
            fotoUpload.files = e.dataTransfer.files;
            const event = new Event('change', { bubbles: true });
            fotoUpload.dispatchEvent(event);
        } else {
            alert('Harap pilih file gambar!');
        }
    });

    fotoUpload.addEventListener('click', function() {
        this.value = '';
    });

    tambahBtn.addEventListener('click', function() {
        const file = fotoUpload.files[0];
        const caption = captionInput.value.trim();

        if (!file) {
            alert('Pilih foto terlebih dahulu!');
            return;
        }

        if (!caption) {
            alert('Tulis cerita untuk foto ini!');
            return;
        }

        // Tampilkan indikator loading (opsional)
        tambahBtn.disabled = true;
        tambahBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Menyimpan...';

        // Proses kompresi gambar
        compressImage(file, (compressedBase64) => {
            const newMemory = {
                src: compressedBase64,
                caption: caption
            };
            memories.push(newMemory);
            saveMemories();
            renderGallery();

            // Reset form
            fotoUpload.value = '';
            captionInput.value = '';
            uploadPreview.innerHTML = `
                <i class="fas fa-cloud-upload-alt"></i>
                <p>Drag & drop foto di sini atau klik untuk memilih</p>
                <span class="file-info">Format: JPG, PNG, GIF (Maks 10MB, akan dikompres)</span>
            `;
            uploadPreview.classList.remove('has-image');

            // Aktifkan kembali tombol
            tambahBtn.disabled = false;
            tambahBtn.innerHTML = '<i class="fas fa-heart"></i> Simpan Kenangan';
        });
    });

    // ============================================
    // 5. NAVIGATION & SCROLL
    // ============================================
    menuToggle.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        this.innerHTML = navMenu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });

    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });

    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                window.scrollTo({
                    top: targetSection.offsetTop - navHeight,
                    behavior: 'smooth'
                });
            }
        });
    });

    function updateActiveLink() {
        let scrollPos = window.pageYOffset + 100;
        sections.forEach(section => {
            const top = section.offsetTop - 100;
            const bottom = top + section.offsetHeight;
            if (scrollPos >= top && scrollPos < bottom) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${section.id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveLink);
    updateActiveLink();

    // ============================================
    // 6. INTERACTIVE ELEMENTS
    // ============================================
    if (heartIcon) {
        heartIcon.addEventListener('click', function() {
            this.style.transform = 'scale(1.3)';
            setTimeout(() => this.style.transform = 'scale(1)', 300);
        });
    }

    if (heartBeat) {
        setInterval(() => {
            heartBeat.style.transform = 'scale(1.1)';
            setTimeout(() => heartBeat.style.transform = 'scale(1)', 300);
        }, 2000);
    }

    // ============================================
    // 7. INITIALIZATION
    // ============================================
    loadMemories();
});