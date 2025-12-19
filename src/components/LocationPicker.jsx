import { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import { MapPin, Navigation, Loader } from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './LocationPicker.css'

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

// Custom marker icons
const createIcon = (color) => L.divIcon({
    className: 'custom-marker',
    html: `<div class="marker-pin" style="background: ${color}"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z"/></svg></div>`,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
})

const pickupIcon = createIcon('#48bb78') // Green
const dropoffIcon = createIcon('#f6ad55') // Orange

// Oran city bounds
const ORAN_BOUNDS = {
    north: 35.78,
    south: 35.60,
    west: -0.75,
    east: -0.50
}

const ORAN_CENTER = { lat: 35.6971, lng: -0.6308 }

// Component to handle map clicks
function MapClickHandler({ onLocationSelect }) {
    useMapEvents({
        click: (e) => {
            const { lat, lng } = e.latlng
            // Check if click is within Oran bounds
            if (lat >= ORAN_BOUNDS.south && lat <= ORAN_BOUNDS.north &&
                lng >= ORAN_BOUNDS.west && lng <= ORAN_BOUNDS.east) {
                onLocationSelect({ lat, lng })
            }
        }
    })
    return null
}

// Component to recenter map
function RecenterMap({ center }) {
    const map = useMap()
    useEffect(() => {
        if (center) {
            map.setView([center.lat, center.lng], 15)
        }
    }, [center, map])
    return null
}

function LocationPicker({
    type = 'pickup', // 'pickup' or 'dropoff'
    value,
    onChange,
    onAddressChange
}) {
    const [position, setPosition] = useState(value || null)
    const [loading, setLoading] = useState(false)
    const [address, setAddress] = useState('')
    const mapRef = useRef(null)

    // Get user's current location
    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('المتصفح لا يدعم تحديد الموقع')
            return
        }

        setLoading(true)
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const newPos = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                }

                // Check if within Oran bounds
                if (newPos.lat >= ORAN_BOUNDS.south && newPos.lat <= ORAN_BOUNDS.north &&
                    newPos.lng >= ORAN_BOUNDS.west && newPos.lng <= ORAN_BOUNDS.east) {
                    setPosition(newPos)
                    onChange?.(newPos)
                    reverseGeocode(newPos)
                } else {
                    alert('موقعك خارج نطاق وهران')
                    // Set to Oran center
                    setPosition(ORAN_CENTER)
                    onChange?.(ORAN_CENTER)
                }
                setLoading(false)
            },
            (error) => {
                console.error('Geolocation error:', error)
                setLoading(false)
                // Set to Oran center on error
                setPosition(ORAN_CENTER)
                onChange?.(ORAN_CENTER)
            },
            { enableHighAccuracy: true, timeout: 10000 }
        )
    }

    // Reverse geocode to get address
    const reverseGeocode = async (pos) => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}&accept-language=ar`
            )
            const data = await response.json()
            if (data.display_name) {
                const parts = data.display_name.split(',')
                const shortAddress = parts.slice(0, 3).join('،')
                setAddress(shortAddress)
                onAddressChange?.(shortAddress)
            }
        } catch (error) {
            console.error('Geocoding error:', error)
        }
    }

    // Handle location selection
    const handleLocationSelect = (newPos) => {
        setPosition(newPos)
        onChange?.(newPos)
        reverseGeocode(newPos)
    }

    // Handle address input
    const handleAddressInput = (e) => {
        setAddress(e.target.value)
        onAddressChange?.(e.target.value)
    }

    return (
        <div className="location-picker-container">
            <div className="map-wrapper neu-card-inset">
                <MapContainer
                    ref={mapRef}
                    center={position || ORAN_CENTER}
                    zoom={14}
                    className="leaflet-map"
                    maxBounds={[
                        [ORAN_BOUNDS.south, ORAN_BOUNDS.west],
                        [ORAN_BOUNDS.north, ORAN_BOUNDS.east]
                    ]}
                    minZoom={12}
                    maxZoom={18}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapClickHandler onLocationSelect={handleLocationSelect} />

                    {position && (
                        <>
                            <Marker
                                position={[position.lat, position.lng]}
                                icon={type === 'pickup' ? pickupIcon : dropoffIcon}
                            />
                            <RecenterMap center={position} />
                        </>
                    )}
                </MapContainer>

                {/* Current location button */}
                <button
                    className="gps-btn neu-btn neu-btn-icon neu-btn-icon-sm"
                    onClick={getCurrentLocation}
                    disabled={loading}
                    title="موقعي الحالي"
                >
                    {loading ? <Loader size={16} className="spinning" /> : <Navigation size={16} />}
                </button>

                {/* Map instructions */}
                {!position && (
                    <div className="map-overlay">
                        <MapPin size={24} />
                        <p>انقر على الخريطة لتحديد الموقع</p>
                    </div>
                )}
            </div>

            {/* Address input */}
            <div className="address-input-wrapper">
                <MapPin size={16} className="address-icon" />
                <input
                    type="text"
                    className="neu-input address-input"
                    placeholder={type === 'pickup' ? 'عنوان الاستلام...' : 'عنوان التوصيل...'}
                    value={address}
                    onChange={handleAddressInput}
                />
            </div>

            {/* Selected coordinates */}
            {position && (
                <div className="coords-display">
                    <span>📍 {position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
                </div>
            )}
        </div>
    )
}

export default LocationPicker
