// Search and category filtering for food cards.
const searchInputs = document.querySelectorAll('.search-input');
const filterButtons = document.querySelectorAll('.filter-btn');
const foodCards = document.querySelectorAll('.food-card');

let activeCategory = 'All';

function applyFilters() {
  const searchTerm = Array.from(searchInputs).map((input) => input.value.trim().toLowerCase()).find(Boolean) || '';
  foodCards.forEach((card) => {
    const name = card.dataset.name.toLowerCase();
    const category = card.dataset.category;
    const matchesSearch = name.includes(searchTerm);
    const matchesCategory = activeCategory === 'All' || category === activeCategory;
    card.classList.toggle('hidden', !(matchesSearch && matchesCategory));
  });
}

searchInputs.forEach((input) => {
  input.addEventListener('input', applyFilters);
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    activeCategory = button.dataset.category;
    applyFilters();
  });
});

applyFilters();
