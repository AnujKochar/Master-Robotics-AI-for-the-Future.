document.addEventListener('DOMContentLoaded', function() {

    // ========== PRELOADER ==========
    setTimeout(function() {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.style.opacity = '0';
            setTimeout(function() {
                preloader.style.display = 'none';
            }, 500);
        }
    }, 1500);

    // ========== API BASE URL ==========
    const API_BASE = window.location.origin;

    // ========== FETCH LIVE STATS FROM DATABASE ==========
    async function fetchStats() {
        try {
            const response = await fetch(`${API_BASE}/api/stats`);
            const data = await response.json();

            document.getElementById('statEnquiries').textContent = data.total_enquiries;
            document.getElementById('statSubscribers').textContent = data.total_subscribers;
            document.getElementById('statStudents').textContent = Math.floor(data.total_enrollments / 10) + 50;

        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    }

    fetchStats();

    // ========== PARTICLE BACKGROUND ==========
    const canvas = document.getElementById('particleCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        function createParticles() {
            for (let i = 0; i < 80; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    radius: Math.random() * 2 + 1,
                    speedX: (Math.random() - 0.5) * 0.5,
                    speedY: (Math.random() - 0.5) * 0.5,
                    color: `rgba(0, 212, 255, ${Math.random() * 0.5})`
                });
            }
        }

        function drawParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();
                p.x += p.speedX;
                p.y += p.speedY;
                if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
                if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
            });
            requestAnimationFrame(drawParticles);
        }

        resizeCanvas();
        createParticles();
        drawParticles();
        window.addEventListener('resize', resizeCanvas);
    }

    // ========== MOBILE MENU ==========
    const menuToggle = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // ========== SMOOTH SCROLLING ==========
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                }
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // ========== FAQ ACCORDION ==========
    document.querySelectorAll('.faq-item').forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });

    // ========== INITIALIZE AOS ==========
    AOS.init({ duration: 800, once: true });

    // ========== INITIALIZE SWIPER ==========
    new Swiper('.testimonial-slider', {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        autoplay: { delay: 5000 },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }
    });

    // ========== CONTACT FORM SUBMIT TO BACKEND ==========
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');

    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                course_interest: document.getElementById('courseInterest').value,
                message: document.getElementById('message').value
            };

            if (!formData.name || !formData.email) {
                showStatus(formStatus, 'Please fill all required fields!', 'error');
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/api/enquiry`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    showStatus(formStatus, result.message, 'success');
                    contactForm.reset();
                    fetchStats(); // Refresh stats
                } else {
                    showStatus(formStatus, result.message, 'error');
                }
            } catch (error) {
                showStatus(formStatus, 'Server error! Please try again.', 'error');
            }
        });
    }

    // ========== NEWSLETTER SUBSCRIPTION ==========
    const newsletterBtn = document.getElementById('newsletterBtn');
    const newsletterEmail = document.getElementById('newsletterEmail');
    const newsletterStatus = document.getElementById('newsletterStatus');

    if (newsletterBtn) {
        newsletterBtn.addEventListener('click', async function() {
            const email = newsletterEmail.value.trim();

            if (!email || !email.includes('@')) {
                showStatus(newsletterStatus, 'Please enter a valid email!', 'error');
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/api/subscribe`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email })
                });

                const result = await response.json();

                if (result.success) {
                    showStatus(newsletterStatus, result.message, 'success');
                    newsletterEmail.value = '';
                    fetchStats();
                } else {
                    showStatus(newsletterStatus, result.message, 'error');
                }
            } catch (error) {
                showStatus(newsletterStatus, 'Server error!', 'error');
            }
        });
    }

    // ========== COURSE ENROLLMENT ==========
    document.querySelectorAll('.btn-course').forEach(button => {
        button.addEventListener('click', async function() {
            const courseName = this.getAttribute('data-course');

            const studentName = prompt('Please enter your full name for enrollment:');
            if (!studentName) return;

            const studentEmail = prompt('Please enter your email address:');
            if (!studentEmail) return;

            try {
                const response = await fetch(`${API_BASE}/api/enroll`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        student_name: studentName,
                        student_email: studentEmail,
                        course_name: courseName
                    })
                });

                const result = await response.json();
                alert(result.message);
                if (result.success) fetchStats();
            } catch (error) {
                alert('Enrollment failed! Please try again.');
            }
        });
    });

    // ========== BLOG READ MORE ==========
    document.querySelectorAll('.read-more').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            alert('📝 Full article coming soon! Stay tuned.');
        });
    });

    function showStatus(element, message, type) {
        element.textContent = message;
        element.style.background = type === 'success' ? 'rgba(0, 255, 100, 0.2)' : 'rgba(255, 0, 100, 0.2)';
        element.style.color = type === 'success' ? '#0f0' : '#f00';
        element.style.padding = '10px';
        element.style.borderRadius = '5px';
        setTimeout(() => {
            element.textContent = '';
            element.style.background = '';
        }, 5000);
    }

    console.log('✅ Frontend connected to Flask Backend!');
});