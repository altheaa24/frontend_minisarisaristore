import { useState } from "react";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Receipt, 
  BarChart3, 
  Search, 
  Plus, 
  Minus, 
  CheckCircle, 
  XCircle,
  User, 
  TrendingUp, 
  AlertCircle, 
  DollarSign, 
  Package, 
  UserMinus, 
  History 
} from "lucide-react";

const INITIAL_PRODUCTS = [
  { id: 1, name: "Books", price: 150.00, category: "Store Staples", stock: 10, img: "📚" },
  { id: 2, name: "Cellphone", price: 5500.00, category: "Store Staples", stock: 5, img: "📱" },
  { id: 3, name: "Laptop", price: 25000.00, category: "Store Staples", stock: 3, img: "💻" },
  { id: 4, name: "Safeguard", price: 45.00, category: "Hygiene", stock: 20, img: "🧼" },
  { id: 5, name: "Cheese Ring", price: 18.00, category: "Snacks", stock: 15, img: "🥯" },
  { id: 6, name: "Piattos", price: 20.00, category: "Snacks", stock: 25, img: "🧀" },
  { id: 7, name: "Sardines", price: 28.00, category: "Canned Goods", stock: 12, img: "🐟" },
  { id: 8, name: "Toothpaste", price: 15.00, category: "Hygiene", stock: 18, img: "🪥" },
  { id: 9, name: "Fruit Soda", price: 25.00, category: "Beverages", stock: 30, img: "🥤" },
];

const INITIAL_HISTORY = [
  { id: "TX-9481", date: "2026-05-19 09:12 AM", customer: "Walk-in Customer", total: 120.00, itemsCount: 6, type: "Cash" },
  { id: "TX-9482", date: "2026-05-19 09:45 AM", customer: "Marites", total: 1500.00, itemsCount: 45, type: "Debt (Utang)" },
  { id: "TX-9483", date: "2026-05-19 10:02 AM", customer: "Mang Juan", total: 85.00, itemsCount: 3, type: "Cash" }
];

export default function App() {
  const [activeTab, setActiveTab] = useState("pos");
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [salesHistory, setSalesHistory] = useState(INITIAL_HISTORY);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdCat, setNewProdCat] = useState("Snacks");

  const [debtName, setDebtName] = useState("");
  const [debtAmount, setDebtAmount] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [toast, setToast] = useState(null);

  const categories = ["All", "Snacks", "Canned Goods", "Hygiene", "Beverages", "Store Staples"];

  const triggerToast = (msg, status = "success") => {
    setToast({ msg, status });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    const parsedPrice = parseFloat(newProdPrice);
    const parsedStock = parseInt(newProdStock);

    if (!newProdName.trim() || isNaN(parsedPrice) || isNaN(parsedStock) || parsedPrice <= 0 || parsedStock < 0) {
      triggerToast("Error: Invalid name, price, or stock allocation format.", "error");
      return;
    }

    const newProduct = {
      id: Date.now(),
      name: newProdName,
      price: parsedPrice,
      category: newProdCat,
      stock: parsedStock,
      img: "📦"
    };

    setProducts([newProduct, ...products]);
    setNewProdName("");
    setNewProdPrice("");
    setNewProdStock("");
    triggerToast(`Successfully added "${newProduct.name}" to inventory!`);
  };

  const addToCart = (product) => {
    if (product.stock <= 0) {
      triggerToast("Error: Insufficient item quantities available.", "error");
      return;
    }
    
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item => 
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { ...product, qty: 1 }];
    });

    setProducts(prevProducts => 
      prevProducts.map(p => p.id === product.id ? { ...p, stock: p.stock - 1 } : p)
    );
  };

  const updateQty = (id, amount) => {
    const product = products.find(p => p.id === id);
    
    if (amount === 1 && product.stock <= 0) {
      triggerToast("Error: Restocked transaction threshold reached.", "error");
      return;
    }

    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === id) {
          const newQty = item.qty + amount;
          return newQty > 0 ? { ...item, qty: newQty } : item;
        }
        return item;
      }).filter(item => item.qty > 0)
    );

    setProducts(prevProducts => 
      prevProducts.map(p => p.id === id ? { ...p, stock: p.stock - amount } : p)
    );
  };

  const handleCheckout = (paymentType = "Cash") => {
    if (cart.length === 0) return;

    let customerName = "Walk-in Customer";
    
    if (paymentType === "Debt (Utang)") {
      if (!customerNote.trim()) {
        triggerToast("Error: Customer specification required inside note field for credit.", "error");
        return;
      }
      customerName = customerNote;
    }

    const newInvoice = {
      id: `TX-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleString(),
      customer: customerName,
      total: cartTotal,
      itemsCount: cart.reduce((acc, item) => acc + item.qty, 0),
      type: paymentType
    };

    setSalesHistory([newInvoice, ...salesHistory]);
    setCart([]);
    setCustomerNote("");
    triggerToast(`Transaction ${newInvoice.id} processed successfully!`);
  };

  const handleLogDebt = (e) => {
    e.preventDefault();
    const amount = parseFloat(debtAmount);

    if (!debtName.trim()) {
      triggerToast("Error: Missing name. Debt record requires a designated user reference.", "error");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      triggerToast("Error: Please provide a valid transaction amount.", "error");
      return;
    }

    const debtInvoice = {
      id: `DB-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleString(),
      customer: debtName,
      total: amount,
      itemsCount: 0,
      type: "Debt (Utang)"
    };

    setSalesHistory([debtInvoice, ...salesHistory]);
    setDebtName("");
    setDebtAmount("");
    triggerToast(`Debt of ₱${amount.toFixed(2)} recorded under ${debtInvoice.customer}!`);
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const totalGrossRevenue = salesHistory.reduce((sum, tx) => sum + tx.total, 0);
  const debtTotalOutstanding = salesHistory.filter(tx => tx.type.includes("Debt")).reduce((sum, tx) => sum + tx.total, 0);
  const absoluteSalesCount = salesHistory.filter(tx => tx.type === "Cash").length;
  const criticalStockAlerts = products.filter(p => p.stock <= 5).length;

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    // Premium Midnight & Dark Blue Minimalist Screen Canvas
    <div className="min-h-screen relative font-sans text-slate-300 bg-gradient-to-tr from-slate-950 via-slate-900 to-blue-950 overflow-x-hidden antialiased">
      
      {/* Soft overlay ambient tone light layer */}
      <div className="absolute inset-0 bg-blue-950/10 pointer-events-none backdrop-blur-[0.5px]" />

      {/* Modern High-Fidelity Floating Toast Platform */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl border font-semibold text-xs shadow-xl backdrop-blur-md bg-slate-900/90 border-blue-900/60 animate-fadeIn">
          {toast.status === "error" ? (
            <XCircle size={14} className="text-rose-400" />
          ) : (
            <CheckCircle size={14} className="text-emerald-400" />
          )}
          <span className={toast.status === "error" ? "text-rose-200" : "text-emerald-200"}>
            {toast.msg}
          </span>
        </div>
      )}

      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Aesthetic Sleek Header Section */}
        <header className="bg-slate-900/60 backdrop-blur-md border-b border-blue-950/80 px-8 py-4.5 flex flex-wrap justify-between items-center shadow-md">
          <div className="flex items-center space-x-2.5">
            <span className="text-2xl opacity-90 drop-shadow-md">✨</span>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                Mini Sari-Sari Store <span className="text-[10px] font-semibold text-blue-400 bg-blue-950/60 px-1.5 py-0.5 rounded-full border border-blue-900/40">PH</span>
              </h1>
              <p className="text-[10px] font-medium text-slate-400 tracking-wider">Minimalist POS & Inventory System</p>
            </div>
          </div>
          <div className="flex items-center space-x-1.5 bg-slate-950/80 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-blue-900/30 shadow-inner">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <User size={12} className="text-blue-400" />
            <span className="font-bold text-[10px] text-blue-300 uppercase tracking-wider">Owner View</span>
          </div>
        </header>

        {/* Minimal High-End Tab System bar */}
        <nav className="bg-slate-900/20 backdrop-blur-2xs border-b border-blue-950/40 flex px-8 gap-1 overflow-x-auto">
          {[
            { id: "dashboard", label: "Overview", icon: LayoutDashboard },
            { id: "pos", label: "POS Counter", icon: ShoppingBag },
            { id: "transactions", label: "Receipt Ledger", icon: Receipt },
            { id: "reports", label: "Inventory Manager", icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3.5 font-bold text-[11px] tracking-wider uppercase transition-all duration-300 border-b-2 whitespace-nowrap relative ${
                  isActive 
                    ? "border-blue-400 text-blue-400 bg-slate-900/40 font-black" 
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/10"
                }`}
              >
                <Icon size={13} className={isActive ? "text-blue-400" : "text-slate-400"} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Core Workspace Grid View router */}
        <main className="p-6 max-w-7xl mx-auto w-full flex-grow flex flex-col justify-start">
          
          {/* VIEW 1: METRICS OVERVIEW PANELS */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/50 border border-blue-950/60 p-4.5 rounded-xl flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Gross Revenue</p>
                    <h3 className="text-lg font-bold text-white mt-0.5">₱{totalGrossRevenue.toFixed(2)}</h3>
                  </div>
                  <div className="p-2 bg-blue-950/60 rounded-lg text-blue-400 border border-blue-900/30"><DollarSign size={16} /></div>
                </div>
                <div className="bg-slate-900/50 border border-blue-950/60 p-4.5 rounded-xl flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Outstanding Credit</p>
                    <h3 className="text-lg font-bold text-rose-400 mt-0.5">₱{debtTotalOutstanding.toFixed(2)}</h3>
                  </div>
                  <div className="p-2 bg-rose-950/40 rounded-lg text-rose-400 border border-rose-900/20"><UserMinus size={16} /></div>
                </div>
                <div className="bg-slate-900/50 border border-blue-950/60 p-4.5 rounded-xl flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Total Volume</p>
                    <h3 className="text-lg font-bold text-white mt-0.5">{absoluteSalesCount} Orders</h3>
                  </div>
                  <div className="p-2 bg-blue-950/60 rounded-lg text-blue-400 border border-blue-900/30"><TrendingUp size={16} /></div>
                </div>
                <div className="bg-slate-900/50 border border-blue-950/60 p-4.5 rounded-xl flex items-center justify-between shadow-md">
                  <div>
                    <p className="text-[9px] uppercase tracking-wider font-bold text-slate-400">Stock Alerts</p>
                    <h3 className="text-lg font-bold text-amber-400 mt-0.5">{criticalStockAlerts} items</h3>
                  </div>
                  <div className="p-2 bg-amber-950/40 rounded-lg text-amber-400 border border-amber-900/20"><AlertCircle size={16} /></div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Credit Account Insertion Panel */}
                <div className="bg-slate-900/50 border border-blue-950/60 p-5 rounded-xl shadow-md h-fit">
                  <h3 className="text-[10px] font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                    <UserMinus size={13} className="text-rose-400" /> Log Store Credit (Utang)
                  </h3>
                  <form onSubmit={handleLogDebt} className="space-y-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Customer Identity</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Marites" 
                        value={debtName}
                        onChange={(e) => setDebtName(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 text-slate-200 placeholder-slate-600 shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Debt Principal (₱)</label>
                      <input 
                        type="number" 
                        placeholder="1500" 
                        value={debtAmount}
                        onChange={(e) => setDebtAmount(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 text-slate-200 placeholder-slate-600 shadow-inner"
                      />
                    </div>
                    <button type="submit" className="w-full text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg uppercase tracking-wider shadow-md transition duration-200">
                      Record Account Node
                    </button>
                  </form>
                </div>

                {/* Audit Trail Log Stream */}
                <div className="lg:col-span-2 bg-slate-900/50 border border-blue-950/60 p-5 rounded-xl shadow-md">
                  <h3 className="text-[10px] font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                    <History size={13} className="text-blue-400" /> Live Audit Trail Ledger
                  </h3>
                  <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
                    {salesHistory.map((item) => (
                      <div key={item.id} className="p-2.5 bg-slate-950/50 border border-blue-950/40 rounded-lg flex justify-between items-center text-xs shadow-2xs">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-200">{item.customer}</span>
                            <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold ${item.type.includes("Debt") ? "bg-rose-950/50 text-rose-300 border border-rose-900/30" : "bg-blue-950/60 text-blue-300 border border-blue-900/30"}`}>{item.type}</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-medium block mt-0.5">{item.date} • {item.id}</span>
                        </div>
                        <span className="font-bold text-slate-300">₱{item.total.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: POINT OF SALE OVERVIEW */}
          {activeTab === "pos" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fadeIn">
              <div className="lg:col-span-2 bg-slate-900/50 rounded-xl border border-blue-950/60 p-5 shadow-md">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
                  <h2 className="text-[10px] font-bold text-white tracking-wider uppercase flex items-center gap-1.5">
                    📦 Product Catalog Board
                  </h2>
                  <div className="relative w-full sm:w-60">
                    <Search className="absolute left-2.5 top-2.5 text-slate-500" size={12} />
                    <input 
                      type="text" 
                      placeholder="Search store shelf..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-900 font-medium text-xs text-slate-200 placeholder-slate-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {/* Category Filtration Panel */}
                  <div className="sm:col-span-1 flex flex-col space-y-1 border-r border-blue-950/40 pr-2">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-left px-2.5 py-1.5 rounded-lg text-[11px] font-bold tracking-wide transition duration-150 ${selectedCategory === cat ? "bg-blue-950/60 text-blue-400 border border-blue-900/40" : "text-slate-400 hover:bg-slate-900/30"}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Stock Render Catalog Matrix */}
                  <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 overflow-y-auto max-h-[420px] pr-1">
                    {filteredProducts.map(product => {
                      const isOutOfStock = product.stock === 0;
                      return (
                        <div 
                          key={product.id}
                          onClick={() => addToCart(product)}
                          className={`group border border-blue-950/40 p-3.5 rounded-xl text-center bg-slate-950/40 shadow-xs relative overflow-hidden transition duration-200 ${isOutOfStock ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:border-blue-900/60 hover:bg-slate-950/90 hover:scale-[1.01]"}`}
                        >
                          <div className="text-xl mb-1">{product.img}</div>
                          <div className="font-bold text-xs text-slate-200 line-clamp-1">{product.name}</div>
                          <div className="text-blue-400 font-bold text-xs mt-0.5">₱{product.price.toFixed(2)}</div>
                          <div className="text-[9px] text-slate-500 font-medium mt-0.5">Stock Level: {product.stock}</div>
                          
                          {isOutOfStock && (
                            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-3xs flex items-center justify-center">
                              <span className="border border-rose-900/40 bg-rose-950/80 text-rose-400 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">Sold Out</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Basket Panel Staging System */}
              <div className="bg-slate-900/50 rounded-xl border border-blue-950/60 p-5 flex flex-col justify-between h-[480px] shadow-md">
                <div>
                  <div className="flex items-center justify-between border-b border-blue-950/40 pb-2.5 mb-2.5">
                    <span className="text-white font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5"><ShoppingBag size={12} className="text-blue-400" /> Staged Checkout Cart</span>
                    <span className="text-[9px] font-bold text-slate-500">{cart.length} unique rows</span>
                  </div>

                  <div className="space-y-1.5 overflow-y-auto max-h-[190px] pr-1">
                    {cart.length === 0 ? (
                      <div className="text-center text-slate-500 py-14 text-xs font-medium italic">
                        Staging checkout basket is empty.
                      </div>
                    ) : (
                      cart.map(item => (
                        <div key={item.id} className="bg-slate-950/40 border border-blue-950/30 p-2 rounded-lg flex justify-between items-center text-xs shadow-2xs">
                          <div className="w-1/2"><p className="font-bold text-slate-300 line-clamp-1">{item.name}</p></div>
                          <div className="flex items-center gap-1">
                            <button onClick={() => updateQty(item.id, -1)} className="p-1 bg-blue-950/60 hover:bg-blue-900 rounded text-blue-400"><Minus size={9} /></button>
                            <span className="font-bold text-blue-400 text-xs w-4 text-center">{item.qty}</span>
                            <button onClick={() => updateQty(item.id, 1)} className="p-1 bg-blue-950/60 hover:bg-blue-900 rounded text-blue-400"><Plus size={9} /></button>
                          </div>
                          <span className="font-bold text-slate-300 w-14 text-right">₱{(item.price * item.qty).toFixed(0)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border-t border-blue-950/40 pt-2.5">
                  <div className="bg-blue-950/30 px-3.5 py-2 rounded-lg flex justify-between items-center mb-2.5 border border-blue-900/20">
                    <span className="font-bold text-[9px] uppercase tracking-wider text-slate-500">Aggregate Bill:</span>
                    <span className="text-lg font-bold text-white tracking-tight">₱{cartTotal.toFixed(2)}</span>
                  </div>

                  <div className="space-y-2">
                    <input 
                      type="text"
                      placeholder="Add customer descriptor label..."
                      value={customerNote}
                      onChange={(e) => setCustomerNote(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none text-slate-200 placeholder-slate-600"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => handleCheckout("Debt (Utang)")}
                        disabled={cart.length === 0}
                        className="bg-transparent hover:bg-rose-950/20 border border-rose-900/40 text-rose-400 font-bold py-2 rounded-lg text-[10px] uppercase tracking-wider transition disabled:opacity-20"
                      >
                        Charge Credit
                      </button>
                      <button 
                        onClick={() => handleCheckout("Cash")}
                        disabled={cart.length === 0}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg text-[10px] uppercase tracking-wider transition disabled:opacity-20 shadow-md"
                      >
                        Settle Cash
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: SETTLED INVOICES DATABASE SHEET */}
          {activeTab === "transactions" && (
            <div className="bg-slate-900/50 rounded-xl border border-blue-950/60 p-5 space-y-4 shadow-md animate-fadeIn">
              <div className="flex justify-between items-center border-b border-blue-950/40 pb-2.5">
                <h2 className="text-[10px] font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Receipt size={13} className="text-blue-400" /> Historic Order Settlement Registry
                </h2>
                <span className="text-[11px] font-bold text-slate-500">{salesHistory.length} sheets total</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-blue-950/40 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                      <th className="py-2 px-3">Receipt Id</th>
                      <th className="py-2 px-3">Date Completed</th>
                      <th className="py-2 px-3">Target Client Account</th>
                      <th className="py-2 px-3">Payment Method</th>
                      <th className="py-2 px-3 text-right">Settled Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-950/20">
                    {salesHistory.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-slate-950/30 transition">
                        <td className="py-2.5 px-3 font-semibold text-slate-500">{invoice.id}</td>
                        <td className="py-2.5 px-3 text-slate-500">{invoice.date}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-300">{invoice.customer}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${invoice.type.includes("Debt") ? "bg-rose-950/40 text-rose-300 border border-rose-900/30" : "bg-blue-950/60 text-blue-300 border border-blue-900/30"}`}>
                            {invoice.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-200">₱{invoice.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW 4: INVENTORY WAREHOUSE MANAGEMENT */}
          {activeTab === "reports" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fadeIn">
              {/* Product Provision Node Insertion Form */}
              <div className="bg-slate-900/50 border border-blue-950/60 p-5 rounded-xl shadow-md">
                <h3 className="text-[10px] font-bold text-white uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                  <Package size={13} className="text-blue-400" /> Provision New Catalog Entry
                </h3>
                <form onSubmit={handleAddProduct} className="space-y-3">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Product Title</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Sprite Mismo" 
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none text-slate-200 placeholder-slate-600 shadow-inner"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Price (₱)</label>
                      <input 
                        type="text" 
                        placeholder="35" 
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none text-slate-200 placeholder-slate-600 shadow-inner"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Allocation Level</label>
                      <input 
                        type="number" 
                        placeholder="12" 
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none text-slate-200 placeholder-slate-600 shadow-inner"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Classification Grouping</label>
                    <select 
                      value={newProdCat}
                      onChange={(e) => setNewProdCat(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-950/60 border border-blue-900/40 rounded-lg focus:outline-none text-slate-400 font-bold"
                    >
                      {categories.filter(c => c !== "All").map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="w-full text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg uppercase tracking-wider shadow-md transition duration-200">
                    Commit Shelf Record
                  </button>
                </form>
              </div>

              {/* Master Ledger Sheets for Stock Values */}
              <div className="lg:col-span-2 bg-slate-900/50 border border-blue-950/60 p-5 rounded-xl shadow-md">
                <h3 className="text-[10px] font-bold text-white uppercase tracking-wider mb-3.5">
                  Current Warehouse Balance Matrix
                </h3>
                <div className="overflow-x-auto max-h-[350px] overflow-y-auto pr-1">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-blue-950/40 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="pb-2 pl-2">Product Sheet Node</th>
                        <th className="pb-2">Group Category</th>
                        <th className="pb-2">Price Value</th>
                        <th className="pb-2 text-right pr-2">Stock Level Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-950/10">
                      {products.map((prod) => (
                        <tr key={prod.id} className="hover:bg-slate-950/20 transition">
                          <td className="py-2.5 pl-2 font-bold text-slate-200 flex items-center gap-1.5">
                            <span className="text-base">{prod.img}</span> {prod.name}
                          </td>
                          <td className="py-2.5 text-slate-400 font-semibold">{prod.category}</td>
                          <td className="py-2.5 text-blue-400 font-bold">₱{prod.price.toFixed(2)}</td>
                          <td className="py-2.5 text-right pr-2">
                            <span className={`font-bold px-2 py-0.5 rounded text-[9px] border ${prod.stock <= 5 ? "bg-amber-950/40 text-amber-400 border-amber-900/30" : "bg-blue-950/40 text-blue-300 border-blue-900/30"}`}>
                              {prod.stock} units
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}