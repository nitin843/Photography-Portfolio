
let photography_grid = document.getElementsByClassName('portfolio-grid')[0];
console.log("photography grid ", photography_grid);

// Store portfolio data globally for filtering
let allPortfolioData = [];

// Category images mapping for fallback
const categoryImages = {
    wedding: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400',
        'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=400'
    ],
    portrait: [
        'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'
    ],
    event: [
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400',
        'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400',
        'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400'
    ],
    nature: [
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
        'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=400',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400'
    ]
};

// Format date helper
function formatPortfolioDate(dateString) {
    if (!dateString) return 'Recent';
    const options = { year: 'numeric', month: 'long' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Get category label
function getCategoryLabel(category) {
    const labels = {
        wedding: 'Wedding Photography',
        portrait: 'Portrait Photography',
        event: 'Event Photography',
        nature: 'Nature Photography',
        commercial: 'Commercial Photography'
    };
    return labels[category] || 'Photography';
}

// Render portfolio items
function renderPortfolioItems(items) {
    if (!photography_grid) return;
    
    photography_grid.innerHTML = items.map((photog, ind) => {
        const category = photog.category || 'wedding';
        const fallbackImages = categoryImages[category] || categoryImages.wedding;
        const fallbackImage = fallbackImages[ind % fallbackImages.length];
        
        return `
            <div class="portfolio-item" data-category="${category}" data-id="${photog.id}">
                <img src="${photog.image_url || fallbackImage}" alt="${photog.title}" 
                     onerror="this.src='${fallbackImage}'">
                <div class="portfolio-overlay">
                    <h4>${photog.title}</h4>
                    <p>${getCategoryLabel(category)}</p>
                    <span class="portfolio-date">${formatPortfolioDate(photog.date)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// Filter portfolio by category
function filterPortfolio(category) {
    if (category === 'all') {
        renderPortfolioItems(allPortfolioData);
    } else {
        const filtered = allPortfolioData.filter(item => item.category === category);
        renderPortfolioItems(filtered);
    }
}

// Get portfolio data from API
const getPortfolioData = async () => {
    try {
        const portfolios = await fetch('http://localhost:3000/api/portfolio');
        const data = await portfolios.json();
        console.log("portfolio data ", data);
        
        allPortfolioData = data;
        renderPortfolioItems(data);
        
        // Setup filter buttons
        setupFilterButtons();
        
    } catch (error) {
        console.log("error occurred while fetching data from server ", error);
        // Show static portfolio items if API fails
        photography_grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-images" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;"></i>
                <h3>Unable to load portfolio</h3>
                <p>Please check if the server is running</p>
            </div>
        `;
    }
}

const timelineData = document.getElementsByClassName('timeline')[0];

const getExperienceData = async () => {
    try {
        const experience = await fetch('http://localhost:3000/api/experience');
        const data = await experience.json();
        console.log("experience data ", data);
        timelineData.innerHTML += data.data.map((exp) => {
            return `<div class="timeline-item">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <h4>${exp.title}</h4>
                                <span class="timeline-company">${exp.company}</span>
                                <span class="timeline-date">${exp.time_range}</span>
                                <p>${exp.description}</p>
                            </div>
                        </div>`;
        }).join('');

    } catch (error) {
        console.log("error occurred while fetching experience data from server ", error);
    }
}

getExperienceData()

// Setup filter button click handlers
function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            btn.classList.add('active');
            
            // Get filter category and filter portfolio
            const filter = btn.dataset.filter;
            filterPortfolio(filter);
        });
    });
}

getPortfolioData();

document.getElementById('btn').addEventListener('click', (e)=>{
    const username = document.getElementById('adminUsername');
    const password = document.getElementById('adminPassword');

    console.log("admin username ", username.value);
    console.log("admin password ", password.value);

    if(username.value == "admin" && password.value == "admin123") {
        alert("Admin LoggedIn successfull ")
        window.location.href = "admin.html";
    } else {
        alert("Invalid credentials")
    }
})