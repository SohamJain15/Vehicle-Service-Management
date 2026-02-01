import { useState, useEffect } from 'react'
import { createService, getServices, updateServiceStatus, getVehicles } from '../api/api'
import { Plus, Search, Calendar, DollarSign, Wrench, X, ChevronDown } from 'lucide-react'

const Services = () => {
  const [services, setServices] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredServices, setFilteredServices] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [formData, setFormData] = useState({
    vehicle_id: '',
    service_type: '',
    cost: '',
  })
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchServices()
    fetchVehicles()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const lower = searchQuery.toLowerCase()
      setFilteredServices(services.filter(s =>
        s.vehicle_number?.toLowerCase().includes(lower) ||
        s.service_type.toLowerCase().includes(lower) ||
        s.status.toLowerCase().includes(lower)
      ))
    } else {
      setFilteredServices(services)
    }
  }, [searchQuery, services])

  const fetchServices = async () => {
    try {
      setLoading(true)
      const response = await getServices()
      setServices(response.data)
      setFilteredServices(response.data)
    } catch (error) {
      console.error('Error fetching services:', error)
      setMessage({ type: 'error', text: 'Failed to fetch services' })
    } finally {
      setLoading(false)
    }
  }

  const fetchVehicles = async () => {
    try {
      const response = await getVehicles()
      setVehicles(response.data)
    } catch (error) {
      console.error('Error fetching vehicles:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    try {
      await createService({
        vehicle_id: parseInt(formData.vehicle_id),
        service_type: formData.service_type,
        cost: parseFloat(formData.cost),
      })
      setMessage({ type: 'success', text: 'Service job created successfully!' })
      setFormData({ vehicle_id: '', service_type: '', cost: '' })
      fetchServices()
      setTimeout(() => setIsModalOpen(false), 1500)
    } catch (error) {
      console.error('Error creating service:', error)
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to create service job',
      })
    }
  }

  const handleStatusChange = async (serviceId, newStatus) => {
    try {
      // Optimistic update
      const updatedServices = services.map(s =>
        s.service_id === serviceId ? { ...s, status: newStatus } : s
      )
      setServices(updatedServices)

      await updateServiceStatus(serviceId, newStatus)
      // No need to fetch again if successful, but can do to be safe or just show toast
    } catch (error) {
      console.error('Error updating service status:', error)
      fetchServices() // revert on error
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-700 border-amber-200'
      case 'In Progress':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'Completed':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Services</h1>
          <p className="text-slate-500 text-sm mt-1">Manage maintenance and repair jobs.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>New Service Job</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6 max-w-md relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Search by vehicle, type or status..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-4 py-2.5 w-full rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-white shadow-sm"
        />
      </div>

      {/* Services Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mx-auto mb-4"></div>
            Loading services...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Wrench size={48} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
            {searchQuery ? 'No services match your search' : 'No service jobs created yet'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Vehicle / Job</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServices.map((service) => (
                  <tr key={service.service_id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Wrench size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{service.vehicle_number}</p>
                          <p className="text-xs text-slate-500">{service.service_type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar size={16} className="text-slate-400" />
                        <span className="text-sm">
                          {new Date(service.service_date).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="relative inline-block w-40">
                        <select
                          value={service.status}
                          onChange={(e) => handleStatusChange(service.service_id, e.target.value)}
                          className={`appearance-none w-full pl-3 pr-8 py-1.5 rounded-full text-xs font-semibold border ${getStatusColor(
                            service.status
                          )} focus:outline-none focus:ring-2 focus:ring-opacity-50 focus:ring-blue-500 cursor-pointer transition-shadow`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-current opacity-50">
                          <ChevronDown size={14} />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm font-medium text-slate-900">
                        ₹{parseFloat(service.cost).toFixed(2)}
                      </span>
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
              <h2 className="text-lg font-bold text-slate-800">New Service Job</h2>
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
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Select Vehicle <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="vehicle_id"
                    value={formData.vehicle_id}
                    onChange={handleChange}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                  >
                    <option value="">Select a vehicle...</option>
                    {vehicles.map((vehicle) => (
                      <option key={vehicle.vehicle_id} value={vehicle.vehicle_id}>
                        {vehicle.vehicle_number} — {vehicle.model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Service Type <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="service_type"
                    value={formData.service_type}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Oil Change, General Service"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                    Estimated Cost (₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-slate-400">₹</span>
                    </div>
                    <input
                      type="number"
                      name="cost"
                      value={formData.cost}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white font-medium py-2.5 rounded-lg hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm"
                  >
                    Create Job
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Services

