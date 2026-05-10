import { useEffect, useMemo, useState } from 'react'
import { api } from './api'
import './App.css'

const money = new Intl.NumberFormat('fr-MA', {
  style: 'currency',
  currency: 'MAD',
})

const orderStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED']

const demoCategories = [
  { id: 1, name: 'Ordinateurs', slug: 'ordinateurs', description: 'PC portables et stations de travail' },
  { id: 2, name: 'Audio', slug: 'audio', description: 'Casques, enceintes et accessoires son' },
  { id: 3, name: 'Accessoires', slug: 'accessoires', description: 'Objets connectes et peripheriques' },
]

const demoProducts = [
  {
    id: 1,
    name: 'Laptop Nova 14',
    description: 'Ultrabook leger avec processeur performant, 16 Go RAM et SSD rapide.',
    price: 8990,
    stock: 12,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
    active: true,
    categoryId: 1,
    categoryName: 'Ordinateurs',
  },
  {
    id: 2,
    name: 'Casque Pulse ANC',
    description: 'Casque Bluetooth avec reduction de bruit et autonomie longue duree.',
    price: 1290,
    stock: 30,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    active: true,
    categoryId: 2,
    categoryName: 'Audio',
  },
  {
    id: 3,
    name: 'Montre Orbit',
    description: 'Montre connectee pour sport, notifications et suivi sante.',
    price: 1790,
    stock: 4,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30e?auto=format&fit=crop&w=900&q=80',
    active: true,
    categoryId: 3,
    categoryName: 'Accessoires',
  },
  {
    id: 4,
    name: 'Clavier Studio',
    description: 'Clavier mecanique compact avec frappe precise et retroeclairage.',
    price: 690,
    stock: 24,
    imageUrl: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=900&q=80',
    active: true,
    categoryId: 3,
    categoryName: 'Accessoires',
  },
]

const demoUsers = [
  { id: 1, fullName: 'Admin E-Store', email: 'admin@estore.com', role: 'ADMIN', active: true },
  { id: 2, fullName: 'Client Demo', email: 'client@estore.com', role: 'CUSTOMER', active: true },
]

const demoBrands = [
  { id: 1, name: 'Apple', logo: '' },
  { id: 2, name: 'Samsung', logo: '' },
  { id: 3, name: 'Sony', logo: '' },
]

const emptyProduct = {
  name: '',
  description: '',
  shortDescription: '',
  fullDescription: '',
  price: '',
  oldPrice: '',
  stock: '',
  minStockQuantity: 3,
  imageUrl: '',
  active: true,
  categoryId: 1,
  brandId: '',
  model: '',
  condition: 'NEW',
  warrantyDuration: 12,
  warrantyType: 'Garantie constructeur',
  promotion: false,
  color: '',
  capacity: '',
  ram: '',
  processor: '',
  screenSize: '',
  serialNumber: '',
  imei: '',
}

const emptyCategory = {
  name: '',
  slug: '',
  description: '',
}

const emptyProfile = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: '',
}

const emptyComplaint = {
  subject: '',
  message: '',
}

const emptyReview = {
  rating: 5,
  comment: '',
}

const emptyPromotion = {
  code: '',
  discountType: 'PERCENTAGE',
  discountValue: '',
  startDate: '',
  endDate: '',
  active: true,
}

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('estore_user'))
  } catch {
    return null
  }
}

function nullableNumber(value) {
  return value === '' || value == null ? null : Number(value)
}

function App() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState({ items: [], total: 0 })
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [brands, setBrands] = useState([])
  const [reviews, setReviews] = useState([])
  const [adminReviews, setAdminReviews] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [complaints, setComplaints] = useState([])
  const [returns, setReturns] = useState([])
  const [promotions, setPromotions] = useState([])
  const [compareList, setCompareList] = useState([])
  const [profile, setProfile] = useState(emptyProfile)
  const [user, setUser] = useState(readStoredUser)
  const [activeView, setActiveView] = useState('shop')
  const [adminTab, setAdminTab] = useState('overview')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [status, setStatus] = useState('Chargement de la boutique...')
  const [apiOnline, setApiOnline] = useState(true)
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: 'client@estore.com',
    password: 'client123',
  })
  const [productForm, setProductForm] = useState(emptyProduct)
  const [editingProductId, setEditingProductId] = useState(null)
  const [categoryForm, setCategoryForm] = useState(emptyCategory)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [brandForm, setBrandForm] = useState({ name: '', logo: '' })
  const [editingBrandId, setEditingBrandId] = useState(null)
  const [promotionForm, setPromotionForm] = useState(emptyPromotion)
  const [complaintForm, setComplaintForm] = useState(emptyComplaint)
  const [reviewForm, setReviewForm] = useState(emptyReview)

  useEffect(() => {
    loadCatalog()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function loadCatalog() {
    try {
      const [categoryData, productData] = await Promise.all([
        api.getCategories(),
        api.getProducts({ admin: true }),
      ])
      const brandData = await api.getBrands()
      setCategories(categoryData)
      setProducts(productData)
      setBrands(brandData)
      setProductForm((current) => ({ ...current, categoryId: categoryData[0]?.id || 1 }))
      setApiOnline(true)
      setStatus('Backend connecte')

      const storedUser = readStoredUser()
      if (storedUser) {
        await loadSessionData(storedUser, true)
      }
    } catch {
      setCategories(demoCategories)
      setProducts(demoProducts)
      setUsers(demoUsers)
      setBrands(demoBrands)
      setApiOnline(false)
      setStatus('Mode demo local')
    }
  }

  async function loadSessionData(currentUser, online = apiOnline) {
    await loadProfile(currentUser, online)
    await loadCart(currentUser.id, online)
    await loadOrders(currentUser, online)
    await loadWishlist(currentUser, online)
    await loadComplaints(currentUser, online)
    if (currentUser.role === 'ADMIN') {
      await loadUsers(online)
      await loadAdminSupport(online)
    }
  }

  async function loadProfile(currentUser, online = apiOnline) {
    if (!currentUser) {
      return
    }
    if (!online) {
      setProfile({
        fullName: currentUser.fullName,
        phone: '',
        address: '',
        city: 'Casablanca',
        country: 'Maroc',
      })
      return
    }
    try {
      setProfile(await api.getProfile(currentUser.id))
    } catch {
      setStatus('Profil non charge')
    }
  }

  async function loadCart(userId, online = apiOnline) {
    if (!online) {
      return
    }
    try {
      setCart(await api.getCart(userId))
    } catch {
      setStatus('Panier local actif')
    }
  }

  async function loadOrders(currentUser, online = apiOnline) {
    if (!online) {
      return
    }
    try {
      const data =
        currentUser.role === 'ADMIN'
          ? await api.getOrders()
          : await api.getUserOrders(currentUser.id)
      setOrders(data)
    } catch {
      setStatus('Commandes non chargees')
    }
  }

  async function loadUsers(online = apiOnline) {
    if (!online) {
      return
    }
    try {
      setUsers(await api.getUsers())
    } catch {
      setStatus('Utilisateurs non charges')
    }
  }

  async function loadWishlist(currentUser, online = apiOnline) {
    if (!online || !currentUser) {
      return
    }
    try {
      setWishlist(await api.getWishlist(currentUser.id))
    } catch {
      setStatus('Favoris non charges')
    }
  }

  async function loadComplaints(currentUser, online = apiOnline) {
    if (!online || !currentUser) {
      return
    }
    try {
      setComplaints(await api.getMyComplaints(currentUser.id))
    } catch {
      setStatus('Reclamations non chargees')
    }
  }

  async function loadAdminSupport(online = apiOnline) {
    if (!online) {
      return
    }
    try {
      const [complaintData, returnData, promotionData, reviewData] = await Promise.all([
        api.getAdminComplaints(),
        api.getAdminReturns(),
        api.getPromotions(),
        api.getAdminReviews(),
      ])
      setComplaints(complaintData)
      setReturns(returnData)
      setPromotions(promotionData)
      setAdminReviews(reviewData)
    } catch {
      setStatus('Support admin non charge')
    }
  }

  async function openProduct(product) {
    setSelectedProduct(product)
    if (!apiOnline) {
      setReviews([])
      return
    }
    try {
      setReviews(await api.getProductReviews(product.id))
    } catch {
      setReviews([])
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        selectedCategory === 'all' || Number(selectedCategory) === product.categoryId
      const text = `${product.name} ${product.description}`.toLowerCase()
      return categoryMatch && text.includes(search.toLowerCase())
    })
  }, [products, search, selectedCategory])

  const stats = useMemo(() => {
    const totalStock = products.reduce((sum, product) => sum + Number(product.stock || 0), 0)
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0)
    const lowStock = products.filter((product) => Number(product.stock) <= 5)
    const activeUsers = users.filter((item) => item.active).length
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    }, {})
    return {
      totalStock,
      revenue,
      lowStock,
      activeUsers,
      statusCounts,
      products: products.length,
      orders: orders.length,
      users: users.length,
    }
  }, [orders, products, users])

  function ensureCustomer() {
    if (user) {
      return true
    }
    setActiveView('account')
    setStatus('Connecte-toi pour continuer')
    return false
  }

  async function handleAuthSubmit(event) {
    event.preventDefault()
    try {
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm
      const signedUser =
        authMode === 'login' ? await api.login(payload) : await api.register(payload)
      setUser(signedUser)
      localStorage.setItem('estore_user', JSON.stringify(signedUser))
      setApiOnline(true)
      setStatus(`Bienvenue ${signedUser.fullName}`)
      await loadSessionData(signedUser, true)
      setActiveView('shop')
    } catch {
      const demoUser =
        authForm.email === 'admin@estore.com'
          ? { id: 1, fullName: 'Admin E-Store', email: authForm.email, role: 'ADMIN', active: true }
          : { id: 2, fullName: authForm.fullName || 'Client Demo', email: authForm.email, role: 'CUSTOMER', active: true }
      setUser(demoUser)
      setUsers(demoUsers)
      localStorage.setItem('estore_user', JSON.stringify(demoUser))
      setApiOnline(false)
      setStatus('Session demo active')
      setActiveView('shop')
    }
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('estore_user')
    setCart({ items: [], total: 0 })
    setOrders([])
    setWishlist([])
    setComplaints([])
    setProfile(emptyProfile)
    setStatus('Session fermee')
  }

  async function addFavorite(product) {
    if (!ensureCustomer()) {
      return
    }
    if (apiOnline) {
      try {
        const saved = await api.addWishlist({ userId: user.id, productId: product.id })
        setWishlist((current) => [saved, ...current.filter((item) => item.productId !== product.id)])
        setStatus('Produit ajoute aux favoris')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setWishlist((current) => [
      { id: Date.now(), userId: user.id, productId: product.id, productName: product.name, imageUrl: product.imageUrl },
      ...current.filter((item) => item.productId !== product.id),
    ])
    setStatus('Favori demo ajoute')
  }

  async function submitReview(event) {
    event.preventDefault()
    if (!ensureCustomer() || !selectedProduct) {
      return
    }
    const payload = {
      userId: user.id,
      productId: selectedProduct.id,
      rating: Number(reviewForm.rating),
      comment: reviewForm.comment,
    }
    if (apiOnline) {
      try {
        const saved = await api.createReview(payload)
        setReviews((current) => [saved, ...current])
        setReviewForm(emptyReview)
        setStatus('Avis enregistre')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setReviews((current) => [
      { id: Date.now(), ...payload, customerName: user.fullName, productName: selectedProduct.name, createdAt: new Date().toISOString() },
      ...current,
    ])
    setReviewForm(emptyReview)
    setStatus('Avis demo ajoute')
  }

  async function submitComplaint(event) {
    event.preventDefault()
    if (!ensureCustomer()) {
      return
    }
    const payload = { userId: user.id, ...complaintForm }
    if (apiOnline) {
      try {
        const saved = await api.createComplaint(payload)
        setComplaints((current) => [saved, ...current])
        setComplaintForm(emptyComplaint)
        setStatus('Reclamation envoyee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setComplaints((current) => [
      { id: Date.now(), ...payload, status: 'OPEN', createdAt: new Date().toISOString() },
      ...current,
    ])
    setComplaintForm(emptyComplaint)
    setStatus('Reclamation demo envoyee')
  }

  async function removeFavorite(item) {
    if (apiOnline) {
      try {
        await api.removeWishlist(item.id)
        setWishlist((current) => current.filter((favorite) => favorite.id !== item.id))
        setStatus('Favori retire')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setWishlist((current) => current.filter((favorite) => favorite.id !== item.id))
    setStatus('Favori demo retire')
  }

  function toggleCompare(product) {
    setCompareList((current) => {
      if (current.some((item) => item.id === product.id)) {
        return current.filter((item) => item.id !== product.id)
      }
      return [product, ...current].slice(0, 3)
    })
  }

  async function submitReturn(order, item) {
    if (!ensureCustomer()) {
      return
    }
    const payload = {
      userId: user.id,
      orderId: order.id,
      productId: item.productId,
      reason: `Demande de retour pour ${item.productName}`,
    }
    if (apiOnline) {
      try {
        await api.createReturn(payload)
        setStatus('Demande de retour envoyee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setStatus('Demande de retour demo enregistree')
  }

  async function saveProfile(event) {
    event.preventDefault()
    if (!user) {
      setStatus('Connecte-toi pour modifier le profil')
      return
    }

    if (apiOnline) {
      try {
        const savedProfile = await api.updateProfile(user.id, profile)
        setProfile(savedProfile)
        setUser((current) => ({ ...current, fullName: savedProfile.fullName }))
        localStorage.setItem('estore_user', JSON.stringify({ ...user, fullName: savedProfile.fullName }))
        setStatus('Profil mis a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }

    setUser((current) => ({ ...current, fullName: profile.fullName || current.fullName }))
    setStatus('Profil demo mis a jour')
  }

  async function addToCart(product) {
    if (!ensureCustomer()) {
      return
    }

    if (product.stock <= 0) {
      setStatus('Stock indisponible')
      return
    }

    if (apiOnline) {
      try {
        const nextCart = await api.addCartItem({
          userId: user.id,
          productId: product.id,
          quantity: 1,
        })
        setCart(nextCart)
        setStatus(`${product.name} ajoute au panier`)
        return
      } catch {
        setApiOnline(false)
      }
    }

    const existingCartItem = cart.items.find((item) => item.productId === product.id)
    if ((existingCartItem?.quantity || 0) >= product.stock) {
      setStatus('Stock insuffisant')
      return
    }

    setCart((current) => {
      const existing = current.items.find((item) => item.productId === product.id)
      const items = existing
        ? current.items.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: item.quantity + 1, lineTotal: (item.quantity + 1) * item.unitPrice }
              : item,
          )
        : [
            ...current.items,
            {
              id: Date.now(),
              productId: product.id,
              productName: product.name,
              imageUrl: product.imageUrl,
              unitPrice: product.price,
              quantity: 1,
              lineTotal: product.price,
            },
          ]
      return { items, total: items.reduce((sum, item) => sum + item.lineTotal, 0) }
    })
    setStatus(`${product.name} ajoute au panier`)
  }

  async function updateCartQuantity(item, quantity) {
    if (quantity < 1) {
      await removeCartItem(item)
      return
    }

    const product = products.find((entry) => entry.id === item.productId)
    if (product && quantity > product.stock) {
      setStatus('Stock insuffisant')
      return
    }

    if (apiOnline) {
      try {
        setCart(await api.updateCartItem(item.id, { quantity }))
        return
      } catch {
        setApiOnline(false)
      }
    }

    setCart((current) => {
      const items = current.items.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity, lineTotal: quantity * cartItem.unitPrice }
          : cartItem,
      )
      return { items, total: items.reduce((sum, cartItem) => sum + cartItem.lineTotal, 0) }
    })
  }

  async function removeCartItem(item) {
    if (apiOnline) {
      try {
        const next = await api.removeCartItem(item.id)
        setCart(next)
        return
      } catch {
        setApiOnline(false)
      }
    }
    setCart((current) => {
      const items = current.items.filter((cartItem) => cartItem.id !== item.id)
      return { items, total: items.reduce((sum, cartItem) => sum + cartItem.lineTotal, 0) }
    })
  }

  async function checkout() {
    if (!ensureCustomer() || cart.items.length === 0) {
      return
    }

    if (apiOnline) {
      try {
        const order = await api.checkout({
          userId: user.id,
          fullName: profile.fullName || user.fullName,
          phone: profile.phone || '',
          email: user.email,
          address: profile.address || '',
          city: profile.city || '',
          postalCode: profile.postalCode || '',
          deliveryMethod: 'STANDARD',
          paymentMethod: 'CASH_ON_DELIVERY',
        })
        setOrders((current) => [order, ...current])
        setCart({ items: [], total: 0 })
        setStatus('Commande creee, stock mis a jour')
        setActiveView('orders')
        await loadCatalog()
        return
      } catch {
        setApiOnline(false)
      }
    }

    const updatedProducts = products.map((product) => {
      const cartItem = cart.items.find((item) => item.productId === product.id)
      return cartItem ? { ...product, stock: product.stock - cartItem.quantity } : product
    })
    const order = {
      id: Date.now(),
      userId: user.id,
      customerName: user.fullName,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      deliveryStatus: 'NOT_SHIPPED',
      total: cart.total,
      createdAt: new Date().toISOString(),
      items: cart.items.map((item) => ({ ...item, productName: item.productName })),
    }
    setProducts(updatedProducts)
    setOrders((current) => [order, ...current])
    setCart({ items: [], total: 0 })
    setStatus('Commande demo creee, stock mis a jour')
    setActiveView('orders')
  }

  function fillProductForm(product) {
    setEditingProductId(product.id)
    setProductForm({
      name: product.name,
      description: product.description || '',
      shortDescription: product.shortDescription || '',
      fullDescription: product.fullDescription || '',
      price: product.price,
      oldPrice: product.oldPrice || '',
      stock: product.stock,
      minStockQuantity: product.minStockQuantity || 3,
      imageUrl: product.imageUrl,
      active: product.active,
      categoryId: product.categoryId,
      brandId: product.brandId || '',
      model: product.model || '',
      condition: product.condition || 'NEW',
      warrantyDuration: product.warrantyDuration || 12,
      warrantyType: product.warrantyType || 'Garantie constructeur',
      promotion: Boolean(product.promotion),
      color: product.color || '',
      capacity: product.capacity || '',
      ram: product.ram || '',
      processor: product.processor || '',
      screenSize: product.screenSize || '',
      serialNumber: product.serialNumber || '',
      imei: product.imei || '',
    })
    setAdminTab('products')
  }

  async function saveProduct(event) {
    event.preventDefault()
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      oldPrice: nullableNumber(productForm.oldPrice),
      stock: Number(productForm.stock),
      minStockQuantity: nullableNumber(productForm.minStockQuantity),
      categoryId: Number(productForm.categoryId),
      brandId: nullableNumber(productForm.brandId),
      warrantyDuration: nullableNumber(productForm.warrantyDuration),
      active: Boolean(productForm.active),
      promotion: Boolean(productForm.promotion),
    }

    if (apiOnline) {
      try {
        const saved = editingProductId
          ? await api.updateProduct(editingProductId, payload)
          : await api.createProduct(payload)
        setProducts((current) =>
          editingProductId
            ? current.map((product) => (product.id === saved.id ? saved : product))
            : [saved, ...current],
        )
        resetProductForm()
        setStatus('Produit enregistre')
        return
      } catch {
        setApiOnline(false)
      }
    }

    const category = categories.find((item) => item.id === Number(payload.categoryId))
    const saved = {
      ...payload,
      id: editingProductId || Date.now(),
      categoryName: category?.name || 'Categorie',
    }
    setProducts((current) =>
      editingProductId
        ? current.map((product) => (product.id === saved.id ? saved : product))
        : [saved, ...current],
    )
    resetProductForm()
    setStatus('Produit demo enregistre')
  }

  function resetProductForm() {
    setEditingProductId(null)
    setProductForm({ ...emptyProduct, categoryId: categories[0]?.id || 1 })
  }

  async function deleteProduct(productId) {
    if (apiOnline) {
      try {
        await api.deleteProduct(productId)
        setProducts((current) => current.filter((product) => product.id !== productId))
        setStatus('Produit supprime')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setProducts((current) => current.filter((product) => product.id !== productId))
    setStatus('Produit demo supprime')
  }

  async function updateProductStock(product, nextStock) {
    const stock = Math.max(0, Number(nextStock))
    if (apiOnline) {
      try {
        const saved = await api.updateProductStock(product.id, { stock })
        setProducts((current) => current.map((item) => (item.id === saved.id ? saved : item)))
        setStatus('Stock mis a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setProducts((current) =>
      current.map((item) => (item.id === product.id ? { ...item, stock } : item)),
    )
    setStatus('Stock demo mis a jour')
  }

  function fillCategoryForm(category) {
    setEditingCategoryId(category.id)
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
    })
    setAdminTab('categories')
  }

  async function saveCategory(event) {
    event.preventDefault()
    const payload = {
      ...categoryForm,
      slug: categoryForm.slug || categoryForm.name.toLowerCase().replaceAll(' ', '-'),
    }

    if (apiOnline) {
      try {
        const saved = editingCategoryId
          ? await api.updateCategory(editingCategoryId, payload)
          : await api.createCategory(payload)
        setCategories((current) =>
          editingCategoryId
            ? current.map((category) => (category.id === saved.id ? saved : category))
            : [saved, ...current],
        )
        resetCategoryForm()
        setStatus('Categorie enregistree')
        return
      } catch {
        setApiOnline(false)
      }
    }

    const saved = { ...payload, id: editingCategoryId || Date.now() }
    setCategories((current) =>
      editingCategoryId
        ? current.map((category) => (category.id === saved.id ? saved : category))
        : [saved, ...current],
    )
    resetCategoryForm()
    setStatus('Categorie demo enregistree')
  }

  function resetCategoryForm() {
    setEditingCategoryId(null)
    setCategoryForm(emptyCategory)
  }

  async function deleteCategory(categoryId) {
    if (products.some((product) => product.categoryId === categoryId)) {
      setStatus('Categorie utilisee par des produits')
      return
    }

    if (apiOnline) {
      try {
        await api.deleteCategory(categoryId)
        setCategories((current) => current.filter((category) => category.id !== categoryId))
        setStatus('Categorie supprimee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setCategories((current) => current.filter((category) => category.id !== categoryId))
    setStatus('Categorie demo supprimee')
  }

  async function updateUser(userRow, patch) {
    const payload = { ...userRow, ...patch }
    if (apiOnline) {
      try {
        const saved = await api.updateUser(userRow.id, {
          fullName: payload.fullName,
          role: payload.role,
          active: payload.active,
        })
        setUsers((current) => current.map((item) => (item.id === saved.id ? saved : item)))
        setStatus('Utilisateur mis a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setUsers((current) => current.map((item) => (item.id === userRow.id ? payload : item)))
    setStatus('Utilisateur demo mis a jour')
  }

  async function updateOrderStatus(orderId, statusValue) {
    if (apiOnline) {
      try {
        const updated = await api.updateOrderStatus(orderId, { status: statusValue })
        setOrders((current) => current.map((order) => (order.id === orderId ? updated : order)))
        setStatus('Statut commande mis a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status: statusValue } : order)),
    )
  }

  function fillBrandForm(brand) {
    setEditingBrandId(brand.id)
    setBrandForm({ name: brand.name, logo: brand.logo || '' })
    setAdminTab('brands')
  }

  function resetBrandForm() {
    setEditingBrandId(null)
    setBrandForm({ name: '', logo: '' })
  }

  async function saveBrand(event) {
    event.preventDefault()
    const payload = { ...brandForm }
    if (apiOnline) {
      try {
        const saved = editingBrandId
          ? await api.updateBrand(editingBrandId, payload)
          : await api.createBrand(payload)
        setBrands((current) =>
          editingBrandId
            ? current.map((brand) => (brand.id === saved.id ? saved : brand))
            : [saved, ...current],
        )
        resetBrandForm()
        setStatus('Marque enregistree')
        return
      } catch {
        setApiOnline(false)
      }
    }
    const saved = { ...payload, id: editingBrandId || Date.now() }
    setBrands((current) =>
      editingBrandId
        ? current.map((brand) => (brand.id === saved.id ? saved : brand))
        : [saved, ...current],
    )
    resetBrandForm()
    setStatus('Marque demo enregistree')
  }

  async function deleteBrand(brandId) {
    if (products.some((product) => product.brandId === brandId)) {
      setStatus('Marque utilisee par des produits')
      return
    }
    if (apiOnline) {
      try {
        await api.deleteBrand(brandId)
        setBrands((current) => current.filter((brand) => brand.id !== brandId))
        setStatus('Marque supprimee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setBrands((current) => current.filter((brand) => brand.id !== brandId))
    setStatus('Marque demo supprimee')
  }

  async function updateComplaintStatus(complaintId, statusValue) {
    if (apiOnline) {
      try {
        const updated = await api.updateComplaintStatus(complaintId, { status: statusValue })
        setComplaints((current) => current.map((item) => (item.id === complaintId ? updated : item)))
        setStatus('Reclamation mise a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setComplaints((current) =>
      current.map((item) => (item.id === complaintId ? { ...item, status: statusValue } : item)),
    )
  }

  async function updateReturnStatus(returnId, statusValue) {
    if (apiOnline) {
      try {
        const updated = await api.updateReturnStatus(returnId, { status: statusValue })
        setReturns((current) => current.map((item) => (item.id === returnId ? updated : item)))
        setStatus('Retour mis a jour')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setReturns((current) =>
      current.map((item) => (item.id === returnId ? { ...item, status: statusValue } : item)),
    )
  }

  async function deleteAdminReview(reviewId) {
    if (apiOnline) {
      try {
        await api.deleteReview(reviewId)
        setAdminReviews((current) => current.filter((review) => review.id !== reviewId))
        setStatus('Avis supprime')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setAdminReviews((current) => current.filter((review) => review.id !== reviewId))
    setStatus('Avis demo supprime')
  }

  async function savePromotion(event) {
    event.preventDefault()
    const payload = {
      ...promotionForm,
      discountValue: Number(promotionForm.discountValue),
      startDate: promotionForm.startDate || null,
      endDate: promotionForm.endDate || null,
    }
    if (apiOnline) {
      try {
        const saved = await api.createPromotion(payload)
        setPromotions((current) => [saved, ...current])
        setPromotionForm(emptyPromotion)
        setStatus('Promotion ajoutee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setPromotions((current) => [{ ...payload, id: Date.now() }, ...current])
    setPromotionForm(emptyPromotion)
    setStatus('Promotion demo ajoutee')
  }

  async function deletePromotion(promotionId) {
    if (apiOnline) {
      try {
        await api.deletePromotion(promotionId)
        setPromotions((current) => current.filter((promotion) => promotion.id !== promotionId))
        setStatus('Promotion supprimee')
        return
      } catch {
        setApiOnline(false)
      }
    }
    setPromotions((current) => current.filter((promotion) => promotion.id !== promotionId))
    setStatus('Promotion demo supprimee')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">ES</span>
          <div>
            <strong>E-Store</strong>
            <small>Spring Boot + React</small>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Navigation principale">
          <button className={activeView === 'shop' ? 'active' : ''} onClick={() => setActiveView('shop')}>
            <span aria-hidden="true">SH</span>
            Boutique
          </button>
          <button className={activeView === 'cart' ? 'active' : ''} onClick={() => setActiveView('cart')}>
            <span aria-hidden="true">CA</span>
            Panier
          </button>
          <button className={activeView === 'orders' ? 'active' : ''} onClick={() => setActiveView('orders')}>
            <span aria-hidden="true">OR</span>
            Historique
          </button>
          <button className={activeView === 'account' ? 'active' : ''} onClick={() => setActiveView('account')}>
            <span aria-hidden="true">AC</span>
            Compte
          </button>
          {user?.role === 'ADMIN' && (
            <button className={activeView === 'admin' ? 'active' : ''} onClick={() => setActiveView('admin')}>
              <span aria-hidden="true">AD</span>
              Admin
            </button>
          )}
        </nav>

        <div className="status-box">
          <span className={apiOnline ? 'dot online' : 'dot offline'} />
          <span>{status}</span>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Projet E-Commerce</p>
            <h1>{getPageTitle(activeView, adminTab)}</h1>
          </div>
          <div className="user-chip">
            <span>{user ? user.fullName : 'Invite'}</span>
            {user && <small>{user.role}</small>}
          </div>
        </header>

        {activeView === 'shop' && (
          <section className="workspace two-columns">
            <div className="content-area">
              <div className="toolbar">
                <label>
                  <span>Recherche</span>
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Nom ou description"
                  />
                </label>
                <label>
                  <span>Categorie</span>
                  <select
                    value={selectedCategory}
                    onChange={(event) => setSelectedCategory(event.target.value)}
                  >
                    <option value="all">Toutes</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <article className="product-card" key={product.id}>
                    <button className="image-button" onClick={() => openProduct(product)}>
                      <img src={product.imageUrl} alt={product.name} />
                    </button>
                    <div className="product-body">
                      <span className="tag">{product.categoryName}</span>
                      <h2>{product.name}</h2>
                      <p>{product.shortDescription || product.description}</p>
                      <div className="product-meta">
                        <strong>{money.format(product.price)}</strong>
                        {product.oldPrice && <del>{money.format(product.oldPrice)}</del>}
                        <span>{product.stock} en stock</span>
                      </div>
                      <small className="muted-line">{product.brandName || 'Marque E-Store'}</small>
                      <div className="actions">
                        <button className="icon-btn" onClick={() => openProduct(product)} title="Voir details">
                          i
                        </button>
                        <button className="icon-btn" onClick={() => addFavorite(product)} title="Ajouter aux favoris">
                          Fav
                        </button>
                        <button className="ghost-btn" onClick={() => toggleCompare(product)}>
                          Comparer
                        </button>
                        <button className="primary-btn" onClick={() => addToCart(product)} disabled={product.stock <= 0}>
                          Ajouter
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {compareList.length > 0 && (
                <ComparePanel products={compareList} toggleCompare={toggleCompare} />
              )}
            </div>
            <CartPanel
              cart={cart}
              checkout={checkout}
              removeCartItem={removeCartItem}
              updateCartQuantity={updateCartQuantity}
            />
          </section>
        )}

        {activeView === 'cart' && (
          <section className="workspace">
            <CartPanel
              cart={cart}
              checkout={checkout}
              removeCartItem={removeCartItem}
              updateCartQuantity={updateCartQuantity}
              wide
            />
          </section>
        )}

        {activeView === 'orders' && (
          <section className="workspace">
            <OrdersView
              orders={orders}
              isAdmin={false}
              title="Historique de commandes"
              submitReturn={submitReturn}
              updateOrderStatus={updateOrderStatus}
            />
          </section>
        )}

        {activeView === 'account' && (
          <section className="workspace account-layout">
            <form className="panel-form" onSubmit={handleAuthSubmit}>
              <div className="segmented">
                <button
                  type="button"
                  className={authMode === 'login' ? 'active' : ''}
                  onClick={() => setAuthMode('login')}
                >
                  Connexion
                </button>
                <button
                  type="button"
                  className={authMode === 'register' ? 'active' : ''}
                  onClick={() => setAuthMode('register')}
                >
                  Inscription
                </button>
              </div>
              {authMode === 'register' && (
                <label>
                  Nom complet
                  <input
                    value={authForm.fullName}
                    onChange={(event) => setAuthForm({ ...authForm, fullName: event.target.value })}
                    required
                  />
                </label>
              )}
              <label>
                Email
                <input
                  type="email"
                  value={authForm.email}
                  onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                  required
                />
              </label>
              <label>
                Mot de passe
                <input
                  type="password"
                  value={authForm.password}
                  onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                  required
                />
              </label>
              <button className="primary-btn" type="submit">
                Valider
              </button>
              {user && (
                <button className="ghost-btn" type="button" onClick={handleLogout}>
                  Deconnexion
                </button>
              )}
            </form>

            <div className="account-summary">
              <h2>Session</h2>
              <p>{user ? `${user.fullName} - ${user.email}` : 'Aucun utilisateur connecte'}</p>
              <div className="metric-row">
                <Metric label="Articles panier" value={cart.items.length} />
                <Metric label="Commandes" value={orders.length} />
              </div>
            </div>

            {user && (
              <form className="panel-form profile-form" onSubmit={saveProfile}>
                <h2>Profil client</h2>
                <label>
                  Nom complet
                  <input
                    value={profile.fullName || ''}
                    onChange={(event) => setProfile({ ...profile, fullName: event.target.value })}
                  />
                </label>
                <div className="form-grid">
                  <label>
                    Telephone
                    <input
                      value={profile.phone || ''}
                      onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                    />
                  </label>
                  <label>
                    Ville
                    <input
                      value={profile.city || ''}
                      onChange={(event) => setProfile({ ...profile, city: event.target.value })}
                    />
                  </label>
                  <label>
                    Code postal
                    <input
                      value={profile.postalCode || ''}
                      onChange={(event) => setProfile({ ...profile, postalCode: event.target.value })}
                    />
                  </label>
                </div>
                <label>
                  Adresse
                  <input
                    value={profile.address || ''}
                    onChange={(event) => setProfile({ ...profile, address: event.target.value })}
                  />
                </label>
                <label>
                  Pays
                  <input
                    value={profile.country || ''}
                    onChange={(event) => setProfile({ ...profile, country: event.target.value })}
                  />
                </label>
                <button className="primary-btn" type="submit">
                  Enregistrer profil
                </button>
              </form>
            )}

            {user && (
              <AccountTools
                complaintForm={complaintForm}
                complaints={complaints}
                removeFavorite={removeFavorite}
                setComplaintForm={setComplaintForm}
                submitComplaint={submitComplaint}
                wishlist={wishlist}
              />
            )}
          </section>
        )}

        {activeView === 'admin' && user?.role === 'ADMIN' && (
          <section className="workspace admin-layout">
            <AdminTabs adminTab={adminTab} setAdminTab={setAdminTab} />

            {adminTab === 'overview' && (
              <AdminOverview stats={stats} apiOnline={apiOnline} />
            )}

            {adminTab === 'products' && (
              <AdminProducts
                brands={brands}
                categories={categories}
                deleteProduct={deleteProduct}
                editingProductId={editingProductId}
                fillProductForm={fillProductForm}
                productForm={productForm}
                products={products}
                resetProductForm={resetProductForm}
                saveProduct={saveProduct}
                setProductForm={setProductForm}
                updateProductStock={updateProductStock}
              />
            )}

            {adminTab === 'categories' && (
              <AdminCategories
                categories={categories}
                categoryForm={categoryForm}
                deleteCategory={deleteCategory}
                editingCategoryId={editingCategoryId}
                fillCategoryForm={fillCategoryForm}
                products={products}
                resetCategoryForm={resetCategoryForm}
                saveCategory={saveCategory}
                setCategoryForm={setCategoryForm}
              />
            )}

            {adminTab === 'users' && (
              <AdminUsers users={users} updateUser={updateUser} />
            )}

            {adminTab === 'orders' && (
              <OrdersView
                orders={orders}
                isAdmin
                title="Commandes clients"
                updateOrderStatus={updateOrderStatus}
              />
            )}

            {adminTab === 'brands' && (
              <AdminBrands
                brandForm={brandForm}
                brands={brands}
                deleteBrand={deleteBrand}
                editingBrandId={editingBrandId}
                fillBrandForm={fillBrandForm}
                resetBrandForm={resetBrandForm}
                saveBrand={saveBrand}
                setBrandForm={setBrandForm}
              />
            )}

            {adminTab === 'promotions' && (
              <AdminPromotions
                deletePromotion={deletePromotion}
                promotionForm={promotionForm}
                promotions={promotions}
                savePromotion={savePromotion}
                setPromotionForm={setPromotionForm}
              />
            )}

            {adminTab === 'support' && (
              <AdminSupport
                complaints={complaints}
                deleteAdminReview={deleteAdminReview}
                reviews={adminReviews}
                returns={returns}
                updateComplaintStatus={updateComplaintStatus}
                updateReturnStatus={updateReturnStatus}
              />
            )}
          </section>
        )}
      </main>

      {selectedProduct && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelectedProduct(null)}>
          <article className="product-modal" onClick={(event) => event.stopPropagation()}>
            <img src={selectedProduct.imageUrl} alt={selectedProduct.name} />
            <div className="modal-content">
              <span className="tag">{selectedProduct.categoryName}</span>
              <h2>{selectedProduct.name}</h2>
              <p>{selectedProduct.fullDescription || selectedProduct.description}</p>
              <strong>{money.format(selectedProduct.price)}</strong>
              <div className="spec-grid">
                <span>Marque: {selectedProduct.brandName || 'Non definie'}</span>
                <span>Modele: {selectedProduct.model || 'Standard'}</span>
                <span>RAM: {selectedProduct.ram || '-'}</span>
                <span>Stockage: {selectedProduct.capacity || '-'}</span>
                <span>Processeur: {selectedProduct.processor || '-'}</span>
                <span>Garantie: {selectedProduct.warrantyDuration || 0} mois</span>
              </div>
              <div className="actions">
                <button className="primary-btn" onClick={() => addToCart(selectedProduct)} disabled={selectedProduct.stock <= 0}>
                  Ajouter
                </button>
                <button className="ghost-btn" onClick={() => addFavorite(selectedProduct)}>
                  Favori
                </button>
                <button className="ghost-btn" onClick={() => setSelectedProduct(null)}>
                  Fermer
                </button>
              </div>
              <form className="review-form" onSubmit={submitReview}>
                <h3>Ajouter un avis</h3>
                <div className="form-grid">
                  <label>
                    Note
                    <select
                      value={reviewForm.rating}
                      onChange={(event) => setReviewForm({ ...reviewForm, rating: event.target.value })}
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>{rating}/5</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Commentaire
                    <input
                      value={reviewForm.comment}
                      onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}
                      placeholder="Ton retour client"
                    />
                  </label>
                </div>
                <button className="primary-btn" type="submit">Publier</button>
              </form>
              <div className="review-list">
                <h3>Avis clients</h3>
                {reviews.length === 0 && <p className="empty-state">Aucun avis pour ce produit</p>}
                {reviews.map((review) => (
                  <div className="support-row" key={review.id}>
                    <strong>{review.customerName || 'Client'}</strong>
                    <span>{review.rating}/5 - {review.comment}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  )
}

function getPageTitle(activeView, adminTab) {
  if (activeView === 'orders') return 'Historique de commandes'
  if (activeView === 'cart') return 'Panier'
  if (activeView === 'account') return 'Compte'
  if (activeView === 'admin') {
    const titles = {
      overview: 'Supervision plateforme',
      products: 'Gestion produits et stock',
      categories: 'Gestion categories',
      users: 'Gestion utilisateurs',
      orders: 'Commandes clients',
      brands: 'Gestion marques',
      promotions: 'Promotions',
      support: 'Avis, reclamations et retours',
    }
    return titles[adminTab]
  }
  return 'Catalogue E-Store'
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function ComparePanel({ products, toggleCompare }) {
  return (
    <div className="table-panel compare-panel">
      <h2>Comparaison produits</h2>
      <div className="compare-grid">
        {products.map((product) => (
          <div className="compare-item" key={product.id}>
            <strong>{product.name}</strong>
            <span>{money.format(product.price)}</span>
            <span>{product.brandName || 'Marque non definie'}</span>
            <span>RAM: {product.ram || '-'}</span>
            <span>Stockage: {product.capacity || '-'}</span>
            <span>Garantie: {product.warrantyDuration || 0} mois</span>
            <button className="ghost-btn" onClick={() => toggleCompare(product)}>Retirer</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function AccountTools({
  complaintForm,
  complaints,
  removeFavorite,
  setComplaintForm,
  submitComplaint,
  wishlist,
}) {
  return (
    <div className="account-tools">
      <div className="table-panel">
        <h2>Favoris</h2>
        <div className="table-list compact-list">
          {wishlist.length === 0 && <p className="empty-state">Aucun produit favori</p>}
          {wishlist.map((item) => (
            <div className="favorite-row" key={item.id}>
              <img src={item.imageUrl} alt="" />
              <strong>{item.productName}</strong>
              <button className="ghost-btn" onClick={() => removeFavorite(item)}>Retirer</button>
            </div>
          ))}
        </div>
      </div>

      <form className="panel-form" onSubmit={submitComplaint}>
        <h2>Nouvelle reclamation</h2>
        <label>
          Sujet
          <input
            value={complaintForm.subject}
            onChange={(event) => setComplaintForm({ ...complaintForm, subject: event.target.value })}
            required
          />
        </label>
        <label>
          Message
          <textarea
            value={complaintForm.message}
            onChange={(event) => setComplaintForm({ ...complaintForm, message: event.target.value })}
            required
          />
        </label>
        <button className="primary-btn" type="submit">Envoyer</button>
      </form>

      <div className="table-panel">
        <h2>Mes reclamations</h2>
        <div className="table-list compact-list">
          {complaints.length === 0 && <p className="empty-state">Aucune reclamation</p>}
          {complaints.map((complaint) => (
            <div className="support-row" key={complaint.id}>
              <strong>{complaint.subject}</strong>
              <span>{complaint.status}</span>
              <small>{complaint.message}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AdminTabs({ adminTab, setAdminTab }) {
  const tabs = [
    ['overview', 'Supervision'],
    ['products', 'Produits'],
    ['categories', 'Categories'],
    ['brands', 'Marques'],
    ['users', 'Utilisateurs'],
    ['orders', 'Commandes'],
    ['promotions', 'Promotions'],
    ['support', 'Support'],
  ]
  return (
    <div className="admin-tabs">
      {tabs.map(([id, label]) => (
        <button key={id} className={adminTab === id ? 'active' : ''} onClick={() => setAdminTab(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}

function AdminOverview({ stats, apiOnline }) {
  return (
    <>
      <div className="metrics">
        <Metric label="Produits" value={stats.products} />
        <Metric label="Stock total" value={stats.totalStock} />
        <Metric label="Commandes" value={stats.orders} />
        <Metric label="Revenu" value={money.format(stats.revenue)} />
        <Metric label="Utilisateurs" value={stats.users} />
        <Metric label="Comptes actifs" value={stats.activeUsers} />
      </div>

      <div className="admin-grid">
        <div className="table-panel">
          <h2>Etat plateforme</h2>
          <div className="health-list">
            <span>API: {apiOnline ? 'connectee' : 'mode demo'}</span>
            <span>Verification du stock: active</span>
            <span>Calcul des montants: automatique</span>
            <span>Enregistrement: Spring Data JPA</span>
            <span>Gestion des erreurs: RestExceptionHandler</span>
          </div>
        </div>

        <div className="table-panel">
          <h2>Stock faible</h2>
          <div className="table-list compact-list">
            {stats.lowStock.length === 0 && <p className="empty-state">Aucun produit critique</p>}
            {stats.lowStock.map((product) => (
              <div className="stock-alert" key={product.id}>
                <strong>{product.name}</strong>
                <span>{product.stock} pcs</span>
              </div>
            ))}
          </div>
        </div>

        <div className="table-panel">
          <h2>Commandes par statut</h2>
          <div className="status-grid">
            {orderStatuses.map((status) => (
              <Metric key={status} label={status} value={stats.statusCounts[status] || 0} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function AdminProducts({
  brands,
  categories,
  deleteProduct,
  editingProductId,
  fillProductForm,
  productForm,
  products,
  resetProductForm,
  saveProduct,
  setProductForm,
  updateProductStock,
}) {
  return (
    <>
      <form className="panel-form product-form" onSubmit={saveProduct}>
        <h2>{editingProductId ? 'Modifier produit' : 'Nouveau produit'}</h2>
        <label>
          Nom
          <input
            value={productForm.name}
            onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
            required
          />
        </label>
        <label>
          Description
          <textarea
            value={productForm.description}
            onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
            required
          />
        </label>
        <div className="form-grid">
          <label>
            Description courte
            <input
              value={productForm.shortDescription}
              onChange={(event) => setProductForm({ ...productForm, shortDescription: event.target.value })}
            />
          </label>
          <label>
            Ancien prix
            <input
              type="number"
              min="0"
              value={productForm.oldPrice}
              onChange={(event) => setProductForm({ ...productForm, oldPrice: event.target.value })}
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Prix
            <input
              type="number"
              min="0"
              value={productForm.price}
              onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
              required
            />
          </label>
          <label>
            Stock
            <input
              type="number"
              min="0"
              value={productForm.stock}
              onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
              required
            />
          </label>
          <label>
            Stock minimal
            <input
              type="number"
              min="0"
              value={productForm.minStockQuantity}
              onChange={(event) => setProductForm({ ...productForm, minStockQuantity: event.target.value })}
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Categorie
            <select
              value={productForm.categoryId}
              onChange={(event) => setProductForm({ ...productForm, categoryId: event.target.value })}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Marque
            <select
              value={productForm.brandId}
              onChange={(event) => setProductForm({ ...productForm, brandId: event.target.value })}
            >
              <option value="">Sans marque</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-grid">
          <label>
            Modele
            <input
              value={productForm.model}
              onChange={(event) => setProductForm({ ...productForm, model: event.target.value })}
            />
          </label>
          <label>
            Etat
            <select
              value={productForm.condition}
              onChange={(event) => setProductForm({ ...productForm, condition: event.target.value })}
            >
              <option value="NEW">Neuf</option>
              <option value="USED">Occasion</option>
              <option value="REFURBISHED">Reconditionne</option>
              <option value="OPEN_BOX">Open box</option>
              <option value="LIKE_NEW">Comme neuf</option>
            </select>
          </label>
        </div>
        <div className="form-grid">
          <label>
            RAM
            <input
              value={productForm.ram}
              onChange={(event) => setProductForm({ ...productForm, ram: event.target.value })}
            />
          </label>
          <label>
            Stockage / capacite
            <input
              value={productForm.capacity}
              onChange={(event) => setProductForm({ ...productForm, capacity: event.target.value })}
            />
          </label>
          <label>
            Processeur
            <input
              value={productForm.processor}
              onChange={(event) => setProductForm({ ...productForm, processor: event.target.value })}
            />
          </label>
          <label>
            Taille ecran
            <input
              value={productForm.screenSize}
              onChange={(event) => setProductForm({ ...productForm, screenSize: event.target.value })}
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Garantie mois
            <input
              type="number"
              min="0"
              value={productForm.warrantyDuration}
              onChange={(event) => setProductForm({ ...productForm, warrantyDuration: event.target.value })}
            />
          </label>
          <label>
            Type garantie
            <input
              value={productForm.warrantyType}
              onChange={(event) => setProductForm({ ...productForm, warrantyType: event.target.value })}
            />
          </label>
          <label>
            Couleur
            <input
              value={productForm.color}
              onChange={(event) => setProductForm({ ...productForm, color: event.target.value })}
            />
          </label>
          <label>
            IMEI / serie
            <input
              value={productForm.imei || productForm.serialNumber}
              onChange={(event) => setProductForm({ ...productForm, imei: event.target.value, serialNumber: event.target.value })}
            />
          </label>
        </div>
        <label>
          Image URL
          <input
            value={productForm.imageUrl}
            onChange={(event) => setProductForm({ ...productForm, imageUrl: event.target.value })}
            required
          />
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={productForm.active}
            onChange={(event) => setProductForm({ ...productForm, active: event.target.checked })}
          />
          Produit actif
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={productForm.promotion}
            onChange={(event) => setProductForm({ ...productForm, promotion: event.target.checked })}
          />
          Promotion
        </label>
        <div className="actions">
          <button className="primary-btn" type="submit">
            Enregistrer
          </button>
          <button className="ghost-btn" type="button" onClick={resetProductForm}>
            Annuler
          </button>
        </div>
      </form>

      <div className="table-panel">
        <h2>Produits</h2>
        <div className="table-list">
          {products.map((product) => (
            <div className="table-row product-row" key={product.id}>
              <img src={product.imageUrl} alt="" />
              <div>
                <strong>{product.name}</strong>
                <small>{product.categoryName}</small>
              </div>
              <span>{money.format(product.price)}</span>
              <StockControls product={product} updateProductStock={updateProductStock} />
              <button className="ghost-btn" onClick={() => fillProductForm(product)}>
                Editer
              </button>
              <button className="danger-btn" onClick={() => deleteProduct(product.id)}>
                Supprimer
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

function StockControls({ product, updateProductStock }) {
  return (
    <div className="stock-controls">
      <button onClick={() => updateProductStock(product, product.stock - 1)}>-</button>
      <input
        type="number"
        min="0"
        value={product.stock}
        onChange={(event) => updateProductStock(product, event.target.value)}
        aria-label={`Stock ${product.name}`}
      />
      <button onClick={() => updateProductStock(product, product.stock + 1)}>+</button>
    </div>
  )
}

function AdminCategories({
  categories,
  categoryForm,
  deleteCategory,
  editingCategoryId,
  fillCategoryForm,
  products,
  resetCategoryForm,
  saveCategory,
  setCategoryForm,
}) {
  return (
    <div className="admin-grid">
      <form className="panel-form" onSubmit={saveCategory}>
        <h2>{editingCategoryId ? 'Modifier categorie' : 'Nouvelle categorie'}</h2>
        <label>
          Nom
          <input
            value={categoryForm.name}
            onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })}
            required
          />
        </label>
        <label>
          Slug
          <input
            value={categoryForm.slug}
            onChange={(event) => setCategoryForm({ ...categoryForm, slug: event.target.value })}
            placeholder="ex: ordinateurs"
          />
        </label>
        <label>
          Description
          <textarea
            value={categoryForm.description}
            onChange={(event) => setCategoryForm({ ...categoryForm, description: event.target.value })}
          />
        </label>
        <div className="actions">
          <button className="primary-btn" type="submit">
            Enregistrer
          </button>
          <button className="ghost-btn" type="button" onClick={resetCategoryForm}>
            Annuler
          </button>
        </div>
      </form>

      <div className="table-panel">
        <h2>Categories</h2>
        <div className="table-list compact-list">
          {categories.map((category) => {
            const productCount = products.filter((product) => product.categoryId === category.id).length
            return (
              <div className="category-row" key={category.id}>
                <div>
                  <strong>{category.name}</strong>
                  <small>{category.slug} - {productCount} produits</small>
                </div>
                <button className="ghost-btn" onClick={() => fillCategoryForm(category)}>
                  Editer
                </button>
                <button className="danger-btn" onClick={() => deleteCategory(category.id)}>
                  Supprimer
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function AdminBrands({
  brandForm,
  brands,
  deleteBrand,
  editingBrandId,
  fillBrandForm,
  resetBrandForm,
  saveBrand,
  setBrandForm,
}) {
  return (
    <div className="admin-grid">
      <form className="panel-form" onSubmit={saveBrand}>
        <h2>{editingBrandId ? 'Modifier marque' : 'Nouvelle marque'}</h2>
        <label>
          Nom
          <input
            value={brandForm.name}
            onChange={(event) => setBrandForm({ ...brandForm, name: event.target.value })}
            required
          />
        </label>
        <label>
          Logo URL
          <input
            value={brandForm.logo}
            onChange={(event) => setBrandForm({ ...brandForm, logo: event.target.value })}
          />
        </label>
        <div className="actions">
          <button className="primary-btn" type="submit">Enregistrer</button>
          <button className="ghost-btn" type="button" onClick={resetBrandForm}>Annuler</button>
        </div>
      </form>

      <div className="table-panel">
        <h2>Marques</h2>
        <div className="table-list compact-list">
          {brands.map((brand) => (
            <div className="brand-row" key={brand.id}>
              <strong>{brand.name}</strong>
              <button className="ghost-btn" onClick={() => fillBrandForm(brand)}>Editer</button>
              <button className="danger-btn" onClick={() => deleteBrand(brand.id)}>Supprimer</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AdminPromotions({
  deletePromotion,
  promotionForm,
  promotions,
  savePromotion,
  setPromotionForm,
}) {
  return (
    <div className="admin-grid">
      <form className="panel-form" onSubmit={savePromotion}>
        <h2>Nouvelle promotion</h2>
        <label>
          Code
          <input
            value={promotionForm.code}
            onChange={(event) => setPromotionForm({ ...promotionForm, code: event.target.value })}
            required
          />
        </label>
        <div className="form-grid">
          <label>
            Type
            <select
              value={promotionForm.discountType}
              onChange={(event) => setPromotionForm({ ...promotionForm, discountType: event.target.value })}
            >
              <option value="PERCENTAGE">Pourcentage</option>
              <option value="FIXED_AMOUNT">Montant fixe</option>
            </select>
          </label>
          <label>
            Valeur
            <input
              type="number"
              min="0"
              value={promotionForm.discountValue}
              onChange={(event) => setPromotionForm({ ...promotionForm, discountValue: event.target.value })}
              required
            />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Debut
            <input
              type="date"
              value={promotionForm.startDate}
              onChange={(event) => setPromotionForm({ ...promotionForm, startDate: event.target.value })}
            />
          </label>
          <label>
            Fin
            <input
              type="date"
              value={promotionForm.endDate}
              onChange={(event) => setPromotionForm({ ...promotionForm, endDate: event.target.value })}
            />
          </label>
        </div>
        <label className="check-row">
          <input
            type="checkbox"
            checked={promotionForm.active}
            onChange={(event) => setPromotionForm({ ...promotionForm, active: event.target.checked })}
          />
          Promotion active
        </label>
        <button className="primary-btn" type="submit">Ajouter promotion</button>
      </form>

      <div className="table-panel">
        <h2>Promotions</h2>
        <div className="table-list compact-list">
          {promotions.length === 0 && <p className="empty-state">Aucune promotion</p>}
          {promotions.map((promotion) => (
            <div className="promotion-row" key={promotion.id}>
              <div>
                <strong>{promotion.code}</strong>
                <small>{promotion.discountType} - {promotion.discountValue}</small>
              </div>
              <span>{promotion.active ? 'Active' : 'Inactive'}</span>
              <button className="danger-btn" onClick={() => deletePromotion(promotion.id)}>Supprimer</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AdminSupport({
  complaints,
  deleteAdminReview,
  reviews,
  returns,
  updateComplaintStatus,
  updateReturnStatus,
}) {
  const complaintStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']
  const returnStatuses = ['RECEIVED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'REFUNDED', 'REPLACED']

  return (
    <div className="admin-grid support-grid">
      <div className="table-panel">
        <h2>Reclamations</h2>
        <div className="table-list compact-list">
          {complaints.length === 0 && <p className="empty-state">Aucune reclamation</p>}
          {complaints.map((complaint) => (
            <div className="support-row" key={complaint.id}>
              <strong>{complaint.subject}</strong>
              <small>{complaint.message}</small>
              <select
                value={complaint.status}
                onChange={(event) => updateComplaintStatus(complaint.id, event.target.value)}
              >
                {complaintStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="table-panel">
        <h2>Retours</h2>
        <div className="table-list compact-list">
          {returns.length === 0 && <p className="empty-state">Aucune demande de retour</p>}
          {returns.map((returnRequest) => (
            <div className="support-row" key={returnRequest.id}>
              <strong>{returnRequest.productName}</strong>
              <small>{returnRequest.reason}</small>
              <select
                value={returnRequest.status}
                onChange={(event) => updateReturnStatus(returnRequest.id, event.target.value)}
              >
                {returnStatuses.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div className="table-panel">
        <h2>Avis clients</h2>
        <div className="table-list compact-list">
          {reviews.length === 0 && <p className="empty-state">Aucun avis</p>}
          {reviews.map((review) => (
            <div className="support-row" key={review.id}>
              <strong>{review.productName}</strong>
              <span>{review.rating}/5 - {review.customerName}</span>
              <small>{review.comment}</small>
              <button className="danger-btn" onClick={() => deleteAdminReview(review.id)}>Supprimer</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AdminUsers({ users, updateUser }) {
  return (
    <div className="table-panel">
      <h2>Utilisateurs</h2>
      <div className="table-list compact-list">
        {users.map((userRow) => (
          <div className="user-row" key={userRow.id}>
            <input
              defaultValue={userRow.fullName}
              onBlur={(event) => updateUser(userRow, { fullName: event.target.value })}
              aria-label={`Nom ${userRow.email}`}
            />
            <div>
              <strong>{userRow.email}</strong>
              <small>ID #{userRow.id}</small>
            </div>
            <select value={userRow.role} onChange={(event) => updateUser(userRow, { role: event.target.value })}>
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <label className="check-row inline-check">
              <input
                type="checkbox"
                checked={Boolean(userRow.active)}
                onChange={(event) => updateUser(userRow, { active: event.target.checked })}
              />
              Actif
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}

function CartPanel({ cart, checkout, removeCartItem, updateCartQuantity, wide = false }) {
  return (
    <aside className={wide ? 'cart-panel wide' : 'cart-panel'}>
      <div className="panel-heading">
        <h2>Panier</h2>
        <strong>{money.format(cart.total || 0)}</strong>
      </div>
      <div className="cart-items">
        {cart.items.length === 0 && <p className="empty-state">Panier vide</p>}
        {cart.items.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.imageUrl} alt="" />
            <div>
              <strong>{item.productName}</strong>
              <span>{money.format(item.unitPrice)}</span>
              <div className="quantity-controls">
                <button onClick={() => updateCartQuantity(item, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateCartQuantity(item, item.quantity + 1)}>+</button>
              </div>
            </div>
            <button className="icon-btn" onClick={() => removeCartItem(item)} title="Retirer">
              x
            </button>
          </div>
        ))}
      </div>
      <button className="primary-btn checkout-btn" onClick={checkout} disabled={cart.items.length === 0}>
        Commander
      </button>
    </aside>
  )
}

function OrdersView({ orders, isAdmin, title, submitReturn, updateOrderStatus }) {
  if (orders.length === 0) {
    return (
      <div className="table-panel">
        <h2>{title}</h2>
        <p className="empty-state">Aucune commande</p>
      </div>
    )
  }

  return (
    <div className="orders-list">
      <h2>{title}</h2>
      {orders.map((order) => (
        <article className="order-card" key={order.id}>
          <div className="order-head">
            <div>
              <strong>Commande #{order.id}</strong>
              <span>{new Date(order.createdAt).toLocaleString('fr-FR')}</span>
              {order.customerName && <span>{order.customerName}</span>}
            </div>
            <div className="order-status">
              {isAdmin ? (
                <select value={order.status} onChange={(event) => updateOrderStatus(order.id, event.target.value)}>
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="tag">{order.status}</span>
              )}
              <strong>{money.format(order.total)}</strong>
            </div>
          </div>
          <div className="order-lines">
            {order.items.map((item) => (
              <span key={`${order.id}-${item.productId}-${item.productName}`}>
                {item.productName} x {item.quantity} = {money.format(item.lineTotal || item.unitPrice * item.quantity)}
                {!isAdmin && order.status === 'DELIVERED' && (
                  <button className="ghost-btn mini-btn" onClick={() => submitReturn(order, item)}>
                    Retour
                  </button>
                )}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  )
}

export default App
