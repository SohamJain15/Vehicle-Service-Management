import { useState, useEffect } from 'react'
import { createVehicle, getVehicles } from '../api/api'
import { Plus, Search, X, Car, Phone, User } from 'lucide-react'

const Vehicles = () => {
  const [vehicles, setVehicles] = useState([])
  const [filteredVehicles, setFilteredVehicles] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isViewMode, setIsViewMode] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicle_number: '',
    model: '',
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchVehicles()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const lower = searchQuery.toLowerCase()
      setFilteredVehicles(vehicles.filter(v =>
        v.vehicle_number.toLowerCase().includes(lower) ||
        v.customer_name.toLowerCase().includes(lower) ||
        v.model.toLowerCase().includes(lower)
      ))
    } else {
      setFilteredVehicles(vehicles)
    }
  }, [searchQuery, vehicles])

  const fetchVehicles = async () => {
    try {
      setLoading(true)
      const response = await getVehicles()
      setVehicles(response.data)
      setFilteredVehicles(response.data)
    } catch (error) {
      console.error('Error fetching vehicles:', error)
      setMessage({ type: 'error', text: 'Failed to fetch vehicles' })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    try {
      await createVehicle(formData)
      setMessage({ type: 'success', text: 'Vehicle registered successfully!' })
      setFormData({ name: '', phone: '', vehicle_number: '', model: '' })
      fetchVehicles()
      setTimeout(() => setIsModalOpen(false), 1500)
    } catch (error) {
      console.error('Error creating vehicle:', error)
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to register vehicle',
      })
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleView = (vehicle) => {
    setFormData({
      name: vehicle.customer_name,
      phone: vehicle.customer_phone,
      vehicle_number: vehicle.vehicle_number,
      model: vehicle.model
    })
    setIsViewMode(true)
    setIsModalOpen(true)
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Vehicles</h1>
          <p className="text-slate-500 text-sm mt-1">Manage local vehicle registry.</p>
        </div>
        <button
          onClick={() => {
            setIsViewMode(false)
            setFormData({ name: '', phone: '', vehicle_number: '', model: '' })
            setIsModalOpen(true)
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>Add Vehicle</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6 max-w-md relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Search by vehicle no, owner, or model..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-4 py-2.5 w-full rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-white shadow-sm"
        />
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mx-auto mb-4"></div>
            Loading vehicles...
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Car size={48} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
            {searchQuery ? 'No vehicles match your search' : 'No vehicles registered yet'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Vehicle Details</th>
                  <th className="px-6 py-4">Owner Name</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.vehicle_id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Car size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{vehicle.vehicle_number}</p>
                          <p className="text-xs text-slate-400">{vehicle.model}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <User size={16} className="text-slate-400" />
                        <span className="text-sm">{vehicle.customer_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone size={16} className="text-slate-400" />
                        <span className="text-sm font-mono">{vehicle.customer_phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleView(vehicle)}
                        className="text-slate-400 hover:text-blue-600 font-medium text-sm px-3 py-1 rounded hover:bg-blue-50 transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">{isViewMode ? 'Vehicle Details' : 'Register New Vehicle'}</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {message.text && (
                <div
                  className={`p-3 rounded-lg text-sm font-medium mb-4 flex items-center gap-2 ${message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                    }`}
                >
                  {message.text}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Owner Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      readOnly={isViewMode}
                      className={`w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${isViewMode ? 'bg-slate-50' : ''}`}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      readOnly={isViewMode}
                      className={`w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${isViewMode ? 'bg-slate-50' : ''}`}
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Vehicle Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="vehicle_number"
                      value={formData.vehicle_number}
                      onChange={handleChange}
                      required
                      readOnly={isViewMode}
                      className={`w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${isViewMode ? 'bg-slate-50' : ''}`}
                      placeholder="MH01AB1234"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Model <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleChange}
                      required
                      readOnly={isViewMode}
                      className={`w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${isViewMode ? 'bg-slate-50' : ''}`}
                      placeholder="Honda City"
                    />
                  </div>
                </div>

                {!isViewMode && (
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm"
                    >
                      Register Vehicle
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Vehicles

