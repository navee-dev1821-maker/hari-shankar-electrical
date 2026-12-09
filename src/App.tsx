import { useState, useMemo } from 'react';
import { PackageSearch, RotateCcw, ArrowUpDown, CheckSquare } from 'lucide-react';
import type {
  AuthActivityLog,
  BulkInquiry,
  Category,
  CopperWireRates,
  EstimateItem,
  Language,
  Product,
  ProductCategory,
  RateHistoryEntry,
  SavedQuote,
  SortOrder,
  StoreSettings,
} from './types';
import { productService } from './services/productService';
import { authService, type CustomerPublicProfile } from './services/authService';
import { getCategoryLabel, UI_STRINGS } from './i18n/translations';
import { LiveRateTicker } from './components/LiveRateTicker';
import { Header } from './components/Header';
import { BrandShowcase } from './components/BrandShowcase';
import { OwnerManagementPanel } from './components/OwnerManagementPanel';
import { ProductCard } from './components/ProductCard';
import { OwnerLoginModal } from './components/OwnerLoginModal';
import { EditProductModal } from './components/EditProductModal';
import { EstimateDrawer } from './components/EstimateDrawer';
import { DailyRateSheetModal } from './components/DailyRateSheetModal';
import { ContactModal } from './components/ContactModal';
import { CustomerAuthModal } from './components/CustomerAuthModal';
import { SavedQuotesModal } from './components/SavedQuotesModal';
import { QuotationModal } from './components/QuotationModal';
import { WiringCalculatorModal } from './components/WiringCalculatorModal';

export function App() {
  const [products, setProducts] = useState<Product[]>(() =>
    productService.getProducts()
  );
  const [copperRates, setCopperRates] = useState<CopperWireRates>(() =>
    productService.getCopperRates()
  );
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(() =>
    productService.getStoreSettings()
  );
  const [brands, setBrands] = useState<string[]>(() =>
    productService.getBrands()
  );
  const [categories, setCategories] = useState<ProductCategory[]>(() =>
    productService.getCategories()
  );

  // Language & Filtering
  const [language, setLanguage] = useState<Language>('en');
  const t = UI_STRINGS[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<Category>('All Categories');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('default');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Customer Auth State (Strictly isolated from Owner Mode)
  const [currentCustomer, setCurrentCustomer] =
    useState<CustomerPublicProfile | null>(() =>
      authService.getCurrentCustomer()
    );
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>(() => {
    const cust = authService.getCurrentCustomer();
    return cust ? authService.getSavedQuotes(cust.id) : [];
  });
  const [isCustomerAuthOpen, setIsCustomerAuthOpen] = useState(false);
  const [isSavedQuotesOpen, setIsSavedQuotesOpen] = useState(false);

  // Owner Role State (Strict separation: ONLY unlocked via OWNER LOGIN)
  const [isOwnerMode, setIsOwnerMode] = useState<boolean>(() =>
    productService.isOwnerAuthenticated()
  );
  const [registeredCustomers, setRegisteredCustomers] = useState<
    CustomerPublicProfile[]
  >(() =>
    productService.isOwnerAuthenticated()
      ? authService.getRegisteredCustomersForOwner()
      : []
  );
  const [authHistory, setAuthHistory] = useState<AuthActivityLog[]>(() =>
    productService.isOwnerAuthenticated()
      ? authService.getAuthHistoryForOwner()
      : []
  );
  const [bulkInquiries, setBulkInquiries] = useState<BulkInquiry[]>(() =>
    productService.isOwnerAuthenticated()
      ? productService.getBulkInquiriesForOwner()
      : []
  );
  const [rateHistory, setRateHistory] = useState<RateHistoryEntry[]>(() =>
    productService.isOwnerAuthenticated()
      ? productService.getRateHistoryForOwner()
      : []
  );

  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [focusAddSignal, setFocusAddSignal] = useState(0);

  // Customer Estimate Cart & Quotation
  const [estimateItems, setEstimateItems] = useState<EstimateItem[]>([]);
  const [isEstimateOpen, setIsEstimateOpen] = useState(false);
  const [quotationMeta, setQuotationMeta] = useState<{
    open: boolean;
    name: string;
    phone: string;
  }>({ open: false, name: '', phone: '' });

  // Info & Calculator Modals
  const [isRateSheetOpen, setIsRateSheetOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === 'All Categories' || p.category === selectedCategory;
      const matchesBrand =
        !selectedBrand || p.brand.toLowerCase() === selectedBrand.toLowerCase();
      const matchesStock = !inStockOnly || p.inStock;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q);
      return matchesCategory && matchesBrand && matchesStock && matchesSearch;
    });

    if (sortOrder === 'price_asc') {
      return [...list].sort((a, b) => a.rate - b.rate);
    }
    if (sortOrder === 'price_desc') {
      return [...list].sort((a, b) => b.rate - a.rate);
    }
    return list;
  }, [products, selectedCategory, selectedBrand, inStockOnly, searchQuery, sortOrder]);

  // Customer Auth Handlers
  const handleCustomerAuthenticated = (customer: CustomerPublicProfile) => {
    setCurrentCustomer(customer);
    setSavedQuotes(authService.getSavedQuotes(customer.id));
    if (isOwnerMode && productService.isOwnerAuthenticated()) {
      setRegisteredCustomers(authService.getRegisteredCustomersForOwner());
      setAuthHistory(authService.getAuthHistoryForOwner());
    }
  };

  const handleCustomerLogout = () => {
    authService.logout();
    setCurrentCustomer(null);
    setSavedQuotes([]);
    setIsSavedQuotesOpen(false);
  };

  const handleSaveQuote = () => {
    if (!currentCustomer || estimateItems.length === 0) return;
    const updated = authService.saveQuote(currentCustomer.id, estimateItems);
    setSavedQuotes(updated);
  };

  const handleLoadQuote = (quote: SavedQuote) => {
    setEstimateItems(quote.items);
    setIsEstimateOpen(true);
  };

  const handleDeleteQuote = (quoteId: string) => {
    if (!currentCustomer) return;
    const updated = authService.deleteQuote(currentCustomer.id, quoteId);
    setSavedQuotes(updated);
  };

  // Estimate Cart Handlers
  const handleAddToEstimate = (product: Product) => {
    setEstimateItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleAddRecommendedBulk = (recommended: EstimateItem[]) => {
    setEstimateItems((prev) => {
      const next = [...prev];
      for (const rec of recommended) {
        const idx = next.findIndex((i) => i.product.id === rec.product.id);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + rec.quantity,
          };
        } else {
          next.push(rec);
        }
      }
      return next;
    });
    setIsEstimateOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setEstimateItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setEstimateItems((prev) =>
      prev.filter((item) => item.product.id !== productId)
    );
  };

  const handleClearEstimate = () => setEstimateItems([]);

  const handleSubmitBulkInquiry = (name: string, phone: string) => {
    productService.submitBulkInquiry(
      name || currentCustomer?.fullName || 'Walk-in Contractor',
      phone || currentCustomer?.mobile || 'Not provided',
      estimateItems
    );
    if (isOwnerMode && productService.isOwnerAuthenticated()) {
      setBulkInquiries(productService.getBulkInquiriesForOwner());
    }
  };

  // Owner Management Handlers (Strictly gated by authenticated Owner session)
  const ensureOwner = (): boolean => {
    return isOwnerMode && productService.isOwnerAuthenticated();
  };

  const handleOwnerLoginSuccess = () => {
    setIsOwnerMode(true);
    setRegisteredCustomers(authService.getRegisteredCustomersForOwner());
    setAuthHistory(authService.getAuthHistoryForOwner());
    setBulkInquiries(productService.getBulkInquiriesForOwner());
    setRateHistory(productService.getRateHistoryForOwner());
  };

  const handleOwnerLogout = () => {
    productService.logoutOwner();
    setIsOwnerMode(false);
    setEditingProduct(null);
    setRegisteredCustomers([]);
    setAuthHistory([]);
    setBulkInquiries([]);
    setRateHistory([]);
  };

  const handleUpdateCopperRates = (
    nextRates: Omit<CopperWireRates, 'updatedAt'>
  ) => {
    if (!ensureOwner()) return;
    const saved = productService.updateTickerRates(nextRates);
    setCopperRates(saved);
  };

  const handleUpdateStoreSettings = (nextSettings: StoreSettings) => {
    if (!ensureOwner()) return;
    const saved = productService.updateStoreSettings(nextSettings);
    setStoreSettings(saved);
  };

  const handleAddProduct = (input: Omit<Product, 'id'>) => {
    if (!ensureOwner()) return;
    const updated = productService.addProduct(input);
    setProducts(updated);
  };

  const handleSaveRate = (productId: string, newRate: number) => {
    if (!ensureOwner()) return;
    const updated = productService.updateProductRate(productId, newRate);
    setProducts(updated);
    setRateHistory(productService.getRateHistoryForOwner());
    setEstimateItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, product: { ...item.product, rate: newRate } }
          : item
      )
    );
  };

  const handleToggleStock = (productId: string) => {
    if (!ensureOwner()) return;
    const updated = productService.toggleProductStock(productId);
    setProducts(updated);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    if (!ensureOwner()) return;
    const updated = productService.updateProduct(updatedProduct);
    setProducts(updated);
    setRateHistory(productService.getRateHistoryForOwner());
    setEstimateItems((prev) =>
      prev.map((item) =>
        item.product.id === updatedProduct.id
          ? { ...item, product: updatedProduct }
          : item
      )
    );
  };

  const handleDeleteProduct = (productId: string) => {
    if (!ensureOwner()) return;
    if (window.confirm('Delete this product from the catalog?')) {
      const updated = productService.deleteProduct(productId);
      setProducts(updated);
      setEstimateItems((prev) =>
        prev.filter((item) => item.product.id !== productId)
      );
    }
  };

  const handleResetDefaults = () => {
    if (!ensureOwner()) return;
    const defaults = productService.resetToDefaults();
    setProducts(defaults);
    setCategories(productService.getCategories());
  };

  const handleAddCategory = (name: string) => {
    if (!ensureOwner()) return;
    setCategories(productService.addCategory(name));
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    if (!ensureOwner()) return;
    const res = productService.renameCategory(oldName, newName);
    setCategories(res.categories);
    setProducts(res.products);
    if (selectedCategory === oldName) {
      setSelectedCategory(newName);
    }
  };

  const handleDeleteCategory = (name: string) => {
    if (!ensureOwner()) return;
    setCategories(productService.deleteCategory(name));
    if (selectedCategory === name) {
      setSelectedCategory('All Categories');
    }
  };

  const handleAddBrand = (brandName: string) => {
    if (!ensureOwner()) return;
    const updated = productService.addBrand(brandName);
    setBrands(updated);
  };

  const handleDeleteBrand = (brandName: string) => {
    if (!ensureOwner()) return;
    const updated = productService.deleteBrand(brandName);
    setBrands(updated);
  };

  const handleExportAuthHistoryCSV = () => {
    if (!ensureOwner()) return;
    const csv = authService.exportAuthHistoryCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-auth-history-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleMarkBulkReviewed = (id: string) => {
    if (!ensureOwner()) return;
    setBulkInquiries(productService.markBulkInquiryReviewed(id));
  };

  const handleDeleteBulkInquiry = (id: string) => {
    if (!ensureOwner()) return;
    setBulkInquiries(productService.deleteBulkInquiry(id));
  };

  const totalEstimateCount = estimateItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const categoryPills: Category[] = ['All Categories', ...categories];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20">
      {/* 1. Top Live Rate Ticker Bar (Amber #F59E0B) */}
      <LiveRateTicker
        rates={copperRates}
        storeSettings={storeSettings}
        isOwnerMode={isOwnerMode}
        language={language}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'ta' : 'en'))}
        onUpdateRates={handleUpdateCopperRates}
      />

      {/* 2. Header & Sub-Navigation */}
      <Header
        storeSettings={storeSettings}
        categories={categories}
        language={language}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        estimateItemCount={totalEstimateCount}
        onOpenEstimate={() => setIsEstimateOpen(true)}
        currentCustomer={currentCustomer}
        savedQuotesCount={savedQuotes.length}
        onCustomerAuthClick={() => setIsCustomerAuthOpen(true)}
        onOpenSavedQuotes={() => setIsSavedQuotesOpen(true)}
        onCustomerLogout={handleCustomerLogout}
        isOwnerMode={isOwnerMode}
        onOwnerLoginClick={() => setIsLoginModalOpen(true)}
        onOwnerLogout={handleOwnerLogout}
        onAddNewProductClick={() => setFocusAddSignal((n) => n + 1)}
        onOpenRateSheet={() => setIsRateSheetOpen(true)}
        onOpenCalculator={() => setIsCalculatorOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* 3. Brand Showcase */}
      <BrandShowcase
        brands={brands}
        selectedBrand={selectedBrand}
        onSelectBrand={setSelectedBrand}
        isOwnerMode={isOwnerMode}
        language={language}
        onAddBrand={handleAddBrand}
        onDeleteBrand={handleDeleteBrand}
      />

      {/* 4. Owner Management Panel (ONLY when Owner Mode Active) */}
      {isOwnerMode && (
        <OwnerManagementPanel
          copperRates={copperRates}
          storeSettings={storeSettings}
          products={products}
          categories={categories}
          registeredCustomers={registeredCustomers}
          authHistory={authHistory}
          bulkInquiries={bulkInquiries}
          rateHistory={rateHistory}
          onUpdateCopperRates={handleUpdateCopperRates}
          onUpdateStoreSettings={handleUpdateStoreSettings}
          onAddProduct={handleAddProduct}
          onAddCategory={handleAddCategory}
          onRenameCategory={handleRenameCategory}
          onDeleteCategory={handleDeleteCategory}
          onResetDefaults={handleResetDefaults}
          onExportAuthHistoryCSV={handleExportAuthHistoryCSV}
          onMarkBulkReviewed={handleMarkBulkReviewed}
          onDeleteBulkInquiry={handleDeleteBulkInquiry}
          focusAddSignal={focusAddSignal}
        />
      )}

      {/* 5. Main Catalog Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 space-y-5 print:hidden">
        {/* Category Pills + Smart Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categoryPills.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-amber-400 border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {getCategoryLabel(language, cat)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                inStockOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              {t.inStockOnly}
            </button>

            <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-bold text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                className="bg-transparent focus:outline-none cursor-pointer"
                aria-label="Sort products by price"
              >
                <option value="default">{t.sortDefault}</option>
                <option value="price_asc">{t.sortPriceAsc}</option>
                <option value="price_desc">{t.sortPriceDesc}</option>
              </select>
            </div>

            <p className="text-xs font-semibold text-slate-500">
              {t.showing}{' '}
              <span className="text-slate-900 font-bold">
                {filteredProducts.length}
              </span>{' '}
              {filteredProducts.length === 1 ? t.product : t.products}
              {selectedBrand ? ` • ${selectedBrand}` : ''}
            </p>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const inCart = estimateItems.find(
                (item) => item.product.id === product.id
              );
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  isOwnerMode={isOwnerMode}
                  language={language}
                  cartQuantity={inCart ? inCart.quantity : 0}
                  onAddToEstimate={handleAddToEstimate}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onSaveRate={handleSaveRate}
                  onToggleStock={handleToggleStock}
                  onEditProduct={(p) => {
                    if (ensureOwner()) setEditingProduct(p);
                  }}
                  onDeleteProduct={handleDeleteProduct}
                />
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <PackageSearch className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              No matching products found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing your search or switching category/brand filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All Categories');
                setSelectedBrand(null);
                setInStockOnly(false);
                setSortOrder('default');
              }}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          </div>
        )}
      </main>

      {/* Store Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 mt-auto print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="font-semibold text-slate-200">
            © {new Date().getFullYear()} {storeSettings.shopName} •{' '}
            {storeSettings.tagline}
          </p>
          <p>{storeSettings.address}</p>
        </div>
      </footer>

      {/* Floating Estimate Button & Slide-Over Drawer */}
      <EstimateDrawer
        isOpen={isEstimateOpen}
        onOpen={() => setIsEstimateOpen(true)}
        onClose={() => setIsEstimateOpen(false)}
        items={estimateItems}
        storeSettings={storeSettings}
        currentCustomer={currentCustomer}
        language={language}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearAll={handleClearEstimate}
        onSaveQuote={handleSaveQuote}
        onRequireLogin={() => {
          setIsEstimateOpen(false);
          setIsCustomerAuthOpen(true);
        }}
        onOpenQuotation={(name, phone) => {
          setIsEstimateOpen(false);
          setQuotationMeta({ open: true, name, phone });
        }}
        onSubmitBulkInquiry={handleSubmitBulkInquiry}
      />

      {/* Printable PDF / GST Quotation Modal */}
      <QuotationModal
        isOpen={quotationMeta.open}
        onClose={() => setQuotationMeta((m) => ({ ...m, open: false }))}
        items={estimateItems}
        storeSettings={storeSettings}
        customerName={quotationMeta.name || currentCustomer?.fullName || ''}
        customerPhone={quotationMeta.phone || currentCustomer?.mobile || ''}
        customerAddress={currentCustomer?.address}
      />

      {/* Smart House Wiring & Plumbing Calculator */}
      <WiringCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        products={products}
        onAddAllToEstimate={handleAddRecommendedBulk}
      />

      {/* Customer Sign Up & Login Modal */}
      <CustomerAuthModal
        isOpen={isCustomerAuthOpen}
        onClose={() => setIsCustomerAuthOpen(false)}
        onAuthenticated={handleCustomerAuthenticated}
      />

      {/* Customer Saved Quotes History Modal */}
      <SavedQuotesModal
        isOpen={isSavedQuotesOpen}
        onClose={() => setIsSavedQuotesOpen(false)}
        customer={currentCustomer}
        quotes={savedQuotes}
        storeSettings={storeSettings}
        onLoadQuote={handleLoadQuote}
        onDeleteQuote={handleDeleteQuote}
      />

      {/* Owner Login Modal */}
      <OwnerLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={handleOwnerLoginSuccess}
      />

      {/* Edit Product Modal (Owner Mode Only) */}
      {isOwnerMode && (
        <EditProductModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(null)}
          onSave={handleUpdateProduct}
        />
      )}

      {/* Daily Rate Sheet Modal */}
      <DailyRateSheetModal
        isOpen={isRateSheetOpen}
        onClose={() => setIsRateSheetOpen(false)}
        products={products}
        copperRates={copperRates}
        storeSettings={storeSettings}
      />

      {/* Contact Us Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        storeSettings={storeSettings}
      />
    </div>
  );
}

export default App;
