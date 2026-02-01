import { useState, useEffect } from 'react'
import { generateBill, getBills, getCompletedServices } from '../api/api'
import { Plus, Search, FileText, CreditCard, X, DollarSign, Calendar } from 'lucide-react'

const Billing = () => {
  const [bills, setBills] = useState([])
  const [completedServices, setCompletedServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedService, setSelectedService] = useState('')
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showBillForm, setShowBillForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filteredBills, setFilteredBills] = useState([])

  useEffect(() => {
    fetchBills()
    fetchCompletedServices()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const lower = searchQuery.toLowerCase()
      setFilteredBills(bills.filter(b =>
        b.vehicle_number?.toLowerCase().includes(lower) ||
        b.customer_name?.toLowerCase().includes(lower) ||
        b.bill_id.toString().includes(lower)
      ))
    } else {
      setFilteredBills(bills)
    }
  }, [searchQuery, bills])

  const fetchBills = async () => {
    try {
      setLoading(true)
      const response = await getBills()
      setBills(response.data)
      setFilteredBills(response.data)
    } catch (error) {
      console.error('Error fetching bills:', error)
      setMessage({ type: 'error', text: 'Failed to fetch bills' })
    } finally {
      setLoading(false)
    }
  }

  const fetchCompletedServices = async () => {
    try {
      const response = await getCompletedServices()
      setCompletedServices(response.data)
    } catch (error) {
      console.error('Error fetching completed services:', error)
    }
  }

  const handleGenerateBill = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    if (!selectedService) {
      setMessage({ type: 'error', text: 'Please select a service' })
      return
    }

    try {
      await generateBill({
        service_id: parseInt(selectedService),
        payment_mode: paymentMode,
      })
      setMessage({ type: 'success', text: 'Bill generated successfully!' })
      setSelectedService('')
      setPaymentMode('Cash')
      fetchBills()
      fetchCompletedServices()
      setTimeout(() => setShowBillForm(false), 1500)
    } catch (error) {
      console.error('Error generating bill:', error)
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to generate bill',
      })
    }
  }

  const getPaymentModeColor = (mode) => {
    switch (mode) {
      case 'Cash': return 'bg-green-100 text-green-700 border-green-200'
      case 'Card': return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'UPI': return 'bg-blue-100 text-blue-700 border-blue-200'
      default: return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing & Invoices</h1>
          <p className="text-slate-500 text-sm mt-1">Generate invoices and track payments.</p>
        </div>
        <button
          onClick={() => setShowBillForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>Generate New Bill</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6 max-w-md relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={18} className="text-slate-400" />
        </div>
        <input
          type="text"
          placeholder="Search by Bill ID, vehicle or customer..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-4 py-2.5 w-full rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm bg-white shadow-sm"
        />
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-400 mx-auto mb-4"></div>
            Loading billing history...
          </div>
        ) : filteredBills.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <FileText size={48} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
            {searchQuery ? 'No invoices match your search' : 'No bills generated yet'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Bill Details</th>
                  <th className="px-6 py-4">Vehicle / Service</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Payment Mode</th>
                  <th className="px-6 py-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBills.map((bill) => (
                  <tr key={bill.bill_id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">Bill #{bill.bill_id}</p>
                          <p className="text-xs text-slate-500">{bill.customer_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">{bill.vehicle_number}</p>
                      <p className="text-xs text-slate-500">{bill.service_type}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-900">₹{parseFloat(bill.total_amount).toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getPaymentModeColor(bill.payment_mode)}`}>
                        {bill.payment_mode}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-sm text-slate-500">
                        {new Date(bill.bill_date).toLocaleDateString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Generate Bill Modal */}
      {showBillForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800">Generate New Invoice</h2>
              <button
                onClick={() => setShowBillForm(false)}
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

              {completedServices.length === 0 ? (
                <div className="text-center py-6 text-slate-500">
                  <p>No pending completed services to bill!</p>
                  <button
                    onClick={() => setShowBillForm(false)}
                    className="mt-4 text-blue-600 font-medium text-sm hover:underline"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleGenerateBill} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Completed Service <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedService}
                      onChange={(e) => setSelectedService(e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    >
                      <option value="">Select a service...</option>
                      {completedServices.map((service) => (
                        <option key={service.service_id} value={service.service_id}>
                          {service.vehicle_number} — {service.service_type} (₹{parseFloat(service.cost).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Payment Mode <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Cash', 'Card', 'UPI', 'Bank Transfer'].map(mode => (
                        <div
                          key={mode}
                          onClick={() => setPaymentMode(mode)}
                          className={`cursor-pointer px-4 py-2 rounded-lg border text-sm font-medium text-center transition-all ${paymentMode === mode
                              ? 'bg-blue-50 border-blue-500 text-blue-700 ring-1 ring-blue-500'
                              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                        >
                          {mode}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full bg-emerald-600 text-white font-medium py-2.5 rounded-lg hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2"
                    >
                      <DollarSign size={18} />
                      Generate Bill
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Billing

