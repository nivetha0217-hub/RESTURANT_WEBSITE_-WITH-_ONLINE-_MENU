// script.js
const WHATSAPP_NUMBER = "910000000000"; // country code + number, digits only

const menu = [
  { name: "Paneer Tikka",      cat: "Starters",    price: 220, veg: true,  emoji: "🧀", desc: "Char-grilled cottage cheese with mint chutney." },
  { name: "Chicken 65",        cat: "Starters",    price: 260, veg: false, emoji: "🍗", desc: "Crispy, spicy fried chicken with curry leaves." },
  { name: "Veg Spring Rolls",  cat: "Starters",    price: 180, veg: true,  emoji: "🥟", desc: "Crunchy rolls filled with fresh vegetables." },
  { name: "Butter Chicken",    cat: "Main Course", price: 340, veg: false, emoji: "🍛", desc: "Tandoori chicken in a creamy tomato gravy." },
  { name: "Dal Makhani",       cat: "Main Course", price: 240, veg: true,  emoji: "🍲", desc: "Black lentils slow-cooked with butter." },
  { name: "Veg Biryani",       cat: "Main Course", price: 250, veg: true,  emoji: "🍚", desc: "Fragrant basmati rice with vegetables." },
  { name: "Butter Naan",       cat: "Breads",      price: 50,  veg: true,  emoji: "🫓", desc: "Soft tandoor bread brushed with butter." },
  { name: "Gulab Jamun",       cat: "Desserts",    price: 90,  veg: true,  emoji: "🍮", desc: "Two warm dumplings in cardamom syrup." },
  { name: "Mango Lassi",       cat: "Drinks",      price: 110, veg: true,  emoji: "🥭", desc: "Chilled yoghurt drink with mango." },
  { name: "Masala Chai",       cat: "Drinks",      price: 40,  veg: true,  emoji: "☕", desc: "Spiced Indian milk tea." }
];

const $ = id => document.getElementById(id);
const cart = {}; // { menuIndex: quantity }
let activeCategory = "All";

function renderFilters() {
  const categories = ["All", ...new Set(menu.map(d => d.cat))];
  $("filters").innerHTML = categories.map(c =>
    `<button class="${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}

function renderMenu() {
  const term = $("search").value.trim().toLowerCase();
  const vegOnly = $("vegOnly").checked;
  const cards = menu.map((d, i) => {
    const show = (activeCategory === "All" || d.cat === activeCategory)
      && (!vegOnly || d.veg)
      && d.name.toLowerCase().includes(term);
    return show ? `
      <article class="card">
        <span class="emoji">${d.emoji}</span>
        <h3>${d.name}</h3>
        <span class="tag ${d.veg ? "veg" : "nonveg"}">${d.veg ? "● VEG" : "▲ NON-VEG"}</span>
        <p>${d.desc}</p>
        <span class="price">₹${d.price}</span>
        <button class="btn" data-add="${i}">Add to Order</button>
      </article>` : "";
  }).join("");
  $("menuGrid").innerHTML = cards || "<p>No dishes found.</p>";
}

const getTotal = () =>
  Object.entries(cart).reduce((sum, [i, qty]) => sum + menu[i].price * qty, 0);

function renderCart() {
  const items = Object.entries(cart);
  $("cart").innerHTML = items.length ? items.map(([i, qty]) => `
    <li>
      <span>${menu[i].name} × ${qty}</span>
      <span>₹${menu[i].price * qty}
        <button data-change="${i}" data-by="-1" aria-label="Remove one">−</button>
        <button data-change="${i}" data-by="1" aria-label="Add one">+</button>
      </span>
    </li>`).join("") : "<li>No items yet. Add dishes from the menu.</li>";
  $("total").textContent = `₹${getTotal()}`;
}

function changeQty(i, by) {
  cart[i] = (cart[i] || 0) + by;
  if (cart[i] <= 0) delete cart[i];
  renderCart();
}

$("filters").addEventListener("click", e => {
  if (!e.target.dataset.cat) return;
  activeCategory = e.target.dataset.cat;
  renderFilters();
  renderMenu();
});
$("search").addEventListener("input", renderMenu);
$("vegOnly").addEventListener("change", renderMenu);
$("menuGrid").addEventListener("click", e => {
  if (e.target.dataset.add !== undefined) changeQty(e.target.dataset.add, 1);
});
$("cart").addEventListener("click", e => {
  const { change, by } = e.target.dataset;
  if (change !== undefined) changeQty(change, Number(by));
});

$("whatsapp").addEventListener("click", () => {
  const items = Object.entries(cart);
  if (!items.length) return alert("Please add at least one dish.");
  const text = "New order:\n" +
    items.map(([i, q]) => `${menu[i].name} x ${q}`).join("\n") +
    `\nTotal: ₹${getTotal()}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
});

// Booking: opens WhatsApp so the request actually reaches the restaurant
$("bookingForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  const text = `Table booking request\nName: ${f.name}\nPhone: ${f.phone}\nDate: ${f.date}\nTime: ${f.time}\nGuests: ${f.guests}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
  $("bookingMsg").textContent = "Press Send in WhatsApp to request your table. We will confirm by reply.";
});

$("navToggle").addEventListener("click", () => {
  const open = $("nav").classList.toggle("open");
  $("navToggle").setAttribute("aria-expanded", open);
});
$("nav").addEventListener("click", () => $("nav").classList.remove("open"));

const now = new Date();
$("date").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().split("T")[0];
$("year").textContent = now.getFullYear();

renderFilters();
renderMenu();
renderCart();