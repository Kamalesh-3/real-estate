import React, { useState, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import {
  Search,
  Map as MapIcon,
  Grid,
  Heart,
  Home,
  Droplet,
  Square,
  CheckCircle,
  Layers,
  ZoomIn,
  ZoomOut,
  Image
} from 'lucide-react'
import './RealEstateDashboard.css'
import myPhoto from './assets/my-photo.jpg'

// Fix Leaflet marker icon path
const DefaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

// Sample properties
const defaultProperties = [
  {
    id: 1,
    title: 'Modern Family House',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200',
    photos: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200',
    ],
    price: '$370k',
    beds: 4,
    baths: 2,
    sqft: 1090,
    address: '6391 Elgin St, Celina, Delaware 10299',
    lat: 47.61,
    lng: -122.33,
    agent: { name: 'Brandon Levin', phone: '(480) 555-0103', avatar: '', verified: true },
    listedBy: 'Turjo Design Group, Inc.',
  },
  {
    id: 2,
    title: 'Luxury Villa',
    image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200',
    photos: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200',
      
    ],
    price: '$160k',
    beds: 5,
    baths: 4,
    sqft: 2240,
    address: '2715 Ash Dr, San Jose, South Dakota 83475',
    lat: 47.63,
    lng: -122.35,
    agent: { name: 'Gustavo Calzoni', phone: '(808) 274-0111', avatar: '', verified: true },
    listedBy: 'SENDAS Estate Group, Inc.',
  },
  {
    id: 3,
    title: 'Contemporary Home',
    image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200',
    photos: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200',
  
    ],
    price: '$550k',
    beds: 4,
    baths: 2,
    sqft: 1090,
    address: '4140 Parker Rd, New Mexico 31134',
    lat: 47.64,
    lng: -122.32,
    agent: { name: 'Chance Doryart', phone: '(209) 009-0104', avatar: '', verified: true },
    listedBy: 'Turjo Design Group, Inc.',
  },
  {
    id: 4,
    title: 'Glass Villa',
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200',
    photos: [
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200',
    ],
    price: '$400k',
    beds: 3,
    baths: 2,
    sqft: 1200,
    address: '8502 Preston Rd, Inglewood, Maine 98380',
    lat: 47.62,
    lng: -122.31,
    agent: { name: 'Craig Herwitz', phone: '(629) 172-0129', avatar: '', verified: true },
    listedBy: 'SENDAS Estate Group, Inc.',
  },
]


const userProfile = {
  name: 'Kamalesh A',
  photo: myPhoto,
}

function IconButton({ children, className = '', ...props }) {
  return <button {...props} className={`icon-button ${className || ''}`}>{children}</button>
}

function PropertyCard({ property, onClick, selected, openPhotoModal }) {
  return (
    <div
      onClick={() => openPhotoModal(property.photos)}
      className={`property-card ${selected ? 'selected' : ''}`}
      role="button"
      tabIndex={0}
    >
      <div className="property-image">
        <img src={property.image} alt={property.title} />
        <div className="photo-count">
          <Image size={14} /> <span>{property.photos?.length || 1}</span>
        </div>
      </div>

      <div className="property-details">
        <div className="property-header">
          <div>
            <h3>{property.title}</h3>
            <p className="address">{property.address}</p>
            <div className="listed-by">{property.listedBy}</div>
          </div>
          <div className="price">{property.price}</div>
        </div>

        <div className="property-meta">
          <div className="meta-item"><Home size={14} /> {property.beds} bd</div>
          <div className="meta-item"><Droplet size={14} /> {property.baths} ba</div>
          <div className="meta-item"><Square size={14} /> {property.sqft} sqft</div>
        </div>

        <div className="property-footer">
          <div className="agent-info">
            <div className="agent-avatar">
              {property.agent.avatar ? (
                <img src={property.agent.avatar} alt={property.agent.name} />
              ) : (
                <div className="agent-placeholder">{property.agent.name[0]}</div>
              )}
            </div>
            <div className="agent-meta">
              <div className="agent-name">
                {property.agent.name} {property.agent.verified && <CheckCircle size={12} className="verified" />}
              </div>
              <div className="agent-phone">{property.agent.phone}</div>
            </div>
          </div>

          <div className="card-actions">
            <IconButton title="Save" aria-label="Save listing"><Heart size={14} /></IconButton>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RealEstateDashboard() {
  const [query, setQuery] = useState('')
  const [minBeds, setMinBeds] = useState(0)
  const [selected, setSelected] = useState(null)
  const [mapInstance, setMapInstance] = useState(null)
  const [sortBy, setSortBy] = useState('latest')
  const [priceRange, setPriceRange] = useState('Any')

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [modalPhotos, setModalPhotos] = useState([])
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)

  const properties = useMemo(() => defaultProperties, [])

  const filtered = useMemo(() => {
    let arr = properties.filter((p) => {
      if (minBeds && p.beds < minBeds) return false
      if (query && !(`${p.title} ${p.address}`.toLowerCase().includes(query.toLowerCase()))) return false
      const priceNumber = parseInt(p.price.replace(/[^0-9]/g, ''))
      if (priceRange === 'Under250' && priceNumber > 250) return false
      if (priceRange === '250to500' && (priceNumber < 250 || priceNumber > 500)) return false
      if (priceRange === 'Above500' && priceNumber < 500) return false
      return true
    })

    if (sortBy === 'price-asc') {
      arr = arr.slice().sort((a, b) => parseInt(a.price.replace(/[^0-9]/g, '')) - parseInt(b.price.replace(/[^0-9]/g, '')))
    } else if (sortBy === 'price-desc') {
      arr = arr.slice().sort((a, b) => parseInt(b.price.replace(/[^0-9]/g, '')) - parseInt(a.price.replace(/[^0-9]/g, '')))
    }

    return arr
  }, [properties, query, minBeds, priceRange, sortBy])

  function focusOnProperty(prop) {
    setSelected(prop.id)
    if (!mapInstance) return
    mapInstance.setView([prop.lat, prop.lng], 14, { animate: true })
  }

  function openPhotoModal(photos, startIndex = 0) {
    setModalPhotos(photos)
    setCurrentPhotoIndex(startIndex)
    setModalOpen(true)
  }

  function closePhotoModal() {
    setModalOpen(false)
    setModalPhotos([])
    setCurrentPhotoIndex(0)
  }

  function nextPhoto() {
    setCurrentPhotoIndex((prev) => (prev + 1) % modalPhotos.length)
  }

  function prevPhoto() {
    setCurrentPhotoIndex((prev) => (prev - 1 + modalPhotos.length) % modalPhotos.length)
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Buy Houses</h1>
          <p>Seattle, WA · {filtered.length} homes found</p>
        </div>

        <div className="header-right">
          <div className="tabs">
            <button className="tab active">Buy</button>
          </div>

          <div className="search-controls">
            <div className="search-box">
              <Search size={16} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by city, address or keyword" />
            </div>

            <div className="view-buttons">
              <IconButton title="Map view"><MapIcon size={16} /></IconButton>
              <IconButton title="Grid view"><Grid size={16} /></IconButton>
            </div>
          </div>

          <div className="profile-box">
            <img src={userProfile.photo} alt="Profile" className="profile-photo" />
            <div className="profile-name">{userProfile.name}</div>
          </div>
        </div>
      </header>

      <div className="content">
        <div className="listings">
          <div className="filters-row">
            <div className="filters">
              <label>Beds</label>
              <select value={minBeds} onChange={(e) => setMinBeds(Number(e.target.value))}>
                <option value={0}>Any</option>
                <option value={1}>1+</option>
                <option value={2}>2+</option>
                <option value={3}>3+</option>
              </select>

              <label>Price</label>
              <select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
                <option value="Any">Any</option>
                <option value="Under250">Under $250K</option>
                <option value="250to500">$250K - $500K</option>
                <option value="Above500">$500K+</option>
              </select>

              <label>Sort</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="latest">Latest</option>
                <option value="price-asc">Price Asc</option>
                <option value="price-desc">Price Desc</option>
              </select>
            </div>
          </div>

          <div className="property-list">
            {filtered.map((p) => (
              <PropertyCard
                key={p.id}
                property={p}
                onClick={focusOnProperty}
                selected={selected === p.id}
                openPhotoModal={openPhotoModal}
              />
            ))}
          </div>
        </div>

        <div className="map-column">
          <div className="map-container">
            <MapContainer center={[47.6062, -122.3321]} zoom={12} style={{ height: '100%', width: '100%' }} whenCreated={setMapInstance}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filtered.map((p) => (
                <Marker key={p.id} position={[p.lat, p.lng]} eventHandlers={{ click: () => setSelected(p.id) }}>
                  <Popup>
                    <div className="popup">
                      <img src={p.image} alt="" />
                      <div className="popup-info">
                        <strong>{p.title}</strong>
                        <span>{p.address}</span>
                        <span>{p.price}</span>
                        <span>Agent: {p.agent.name} ({p.agent.phone})</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            <div className="map-floating-controls">
              <button className="map-control"><ZoomIn size={16} /></button>
              <button className="map-control"><ZoomOut size={16} /></button>
              <button className="map-control"><Layers size={16} /></button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal for property photos */}
      {modalOpen && (
        <div className="modal-overlay" onClick={closePhotoModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closePhotoModal}>X</button>
            <img src={modalPhotos[currentPhotoIndex]} alt="Property" className="modal-photo" />
            {modalPhotos.length > 1 && (
              <>
                <button className="modal-prev" onClick={prevPhoto}>&lt;</button>
                <button className="modal-next" onClick={nextPhoto}>&gt;</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
