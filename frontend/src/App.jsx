import React, { useState } from 'react';
import { CheckCircle, XCircle, DollarSign, TrendingUp, AlertCircle, User, Briefcase, Home, Calendar, CreditCard, Building2, Gem, Wallet, FileText } from 'lucide-react';

const App = () => {
  const [formData, setFormData] = useState({
    no_of_dependents: '',
    education: 'Graduate',
    self_employed: 'No',
    income_annum: '',
    loan_amount: '',
    loan_term: '',
    cibil_score: '',
    residential_assets_value: '',
    commercial_assets_value: '',
    luxury_assets_value: '',
    bank_asset_value: ''
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.no_of_dependents || formData.no_of_dependents < 0) {
      newErrors.no_of_dependents = 'Please enter valid number of dependents';
    }
    if (!formData.income_annum || formData.income_annum <= 0) {
      newErrors.income_annum = 'Annual income must be greater than 0';
    }
    if (!formData.loan_amount || formData.loan_amount <= 0) {
      newErrors.loan_amount = 'Loan amount must be greater than 0';
    }
    if (!formData.loan_term || formData.loan_term < 1 || formData.loan_term > 30) {
      newErrors.loan_term = 'Loan term must be between 1 and 30 years';
    }
    if (!formData.cibil_score || formData.cibil_score < 300 || formData.cibil_score > 900) {
      newErrors.cibil_score = 'CIBIL score must be between 300 and 900';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // INTEGRATED LOGIC: Talking to your Flask Backend
// 1. Create a variable for your API URL (better to use .env)
const API_URL = process.env.REACT_APP_API_URL || 'https://smart-loan-approval-api.onrender.com';

const handleSubmit = async (e) => {
  if (!validateForm()) return;
  setLoading(true);
  
  try {
    const response = await fetch(`${API_URL}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (!response.ok) {
      // This helps you see if it's a 404 (wrong URL) or 500 (server crash)
      throw new Error(`Server Error: ${response.status}`);
    }

    const prediction = await response.json();
    setResult(prediction);
  } catch (error) {
    console.error('Detailed Error:', error);
    // Updated alert to show the ACTUAL error
    alert(`Connection Failed: ${error.message}. Check if the backend is awake on Render.`);
  } finally {
    setLoading(false);
  }
};

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const resetForm = () => {
    setFormData({
      no_of_dependents: '',
      education: 'Graduate',
      self_employed: 'No',
      income_annum: '',
      loan_amount: '',
      loan_term: '',
      cibil_score: '',
      residential_assets_value: '',
      commercial_assets_value: '',
      luxury_assets_value: '',
      bank_asset_value: ''
    });
    setResult(null);
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <DollarSign className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-3">
            Smart Loan Approval System
          </h1>
          <p className="text-lg text-gray-600">
            AI-Powered Loan Eligibility Assessment • Random Forest ML Model • 98% Accuracy
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
          {!result ? (
            <div className="space-y-8">
              {/* Personal Information Section */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center mr-4 text-lg font-bold">
                    1
                  </div>
                  <User className="w-6 h-6 mr-2 text-blue-600" />
                  Personal Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <User className="w-4 h-4 mr-2 text-gray-500" />
                      Number of Dependents
                    </label>
                    <input
                      type="number"
                      name="no_of_dependents"
                      value={formData.no_of_dependents}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="e.g., 2"
                      min="0"
                    />
                    {errors.no_of_dependents && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.no_of_dependents}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <FileText className="w-4 h-4 mr-2 text-gray-500" />
                      Education Level
                    </label>
                    <select
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="Graduate">Graduate</option>
                      <option value="Not Graduate">Not Graduate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Briefcase className="w-4 h-4 mr-2 text-gray-500" />
                      Employment Status
                    </label>
                    <select
                      name="self_employed"
                      value={formData.self_employed}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    >
                      <option value="Yes">Self-Employed</option>
                      <option value="No">Salaried</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <CreditCard className="w-4 h-4 mr-2 text-gray-500" />
                      CIBIL Score
                    </label>
                    <input
                      type="number"
                      name="cibil_score"
                      value={formData.cibil_score}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      placeholder="300-900"
                      min="300"
                      max="900"
                    />
                    {errors.cibil_score && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.cibil_score}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial Information Section */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-10 h-10 bg-green-600 text-white rounded-full flex items-center justify-center mr-4 text-lg font-bold">
                    2
                  </div>
                  <TrendingUp className="w-6 h-6 mr-2 text-green-600" />
                  Financial Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Annual Income (₹)
                    </label>
                    <input
                      type="number"
                      name="income_annum"
                      value={formData.income_annum}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="e.g., 1200000"
                    />
                    {errors.income_annum && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.income_annum}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Loan Amount Requested (₹)
                    </label>
                    <input
                      type="number"
                      name="loan_amount"
                      value={formData.loan_amount}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="e.g., 5000000"
                    />
                    {errors.loan_amount && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.loan_amount}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                      Loan Term (years)
                    </label>
                    <input
                      type="number"
                      name="loan_term"
                      value={formData.loan_term}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="e.g., 15"
                      min="1"
                      max="30"
                    />
                    {errors.loan_term && (
                      <p className="text-red-500 text-xs mt-1 flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" />
                        {errors.loan_term}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Assets Section */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <div className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center mr-4 text-lg font-bold">
                    3
                  </div>
                  <Building2 className="w-6 h-6 mr-2 text-purple-600" />
                  Assets Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Home className="w-4 h-4 mr-2 text-gray-500" />
                      Residential Assets Value (₹)
                    </label>
                    <input
                      type="number"
                      name="residential_assets_value"
                      value={formData.residential_assets_value}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="e.g., 2000000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Building2 className="w-4 h-4 mr-2 text-gray-500" />
                      Commercial Assets Value (₹)
                    </label>
                    <input
                      type="number"
                      name="commercial_assets_value"
                      value={formData.commercial_assets_value}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="e.g., 500000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Gem className="w-4 h-4 mr-2 text-gray-500" />
                      Luxury Assets Value (₹)
                    </label>
                    <input
                      type="number"
                      name="luxury_assets_value"
                      value={formData.luxury_assets_value}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="e.g., 300000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <Wallet className="w-4 h-4 mr-2 text-gray-500" />
                      Bank Assets Value (₹)
                    </label>
                    <input
                      type="number"
                      name="bank_asset_value"
                      value={formData.bank_asset_value}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      placeholder="e.g., 550000"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Analyzing Application...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Check Loan Eligibility
                    </span>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Result Card */}
              <div className={`p-8 rounded-2xl ${result.loan_status === 1 ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200' : 'bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-200'}`}>
                <div className="flex items-center justify-center mb-6">
                  {result.loan_status === 1 ? (
                    <CheckCircle className="w-24 h-24 text-green-600" />
                  ) : (
                    <XCircle className="w-24 h-24 text-red-600" />
                  )}
                </div>
                
                <h2 className={`text-4xl font-bold text-center mb-4 ${result.loan_status === 1 ? 'text-green-700' : 'text-red-700'}`}>
                  {result.loan_status === 1 ? 'Loan Approved! 🎉' : 'Loan Not Approved'}
                </h2>
                
                <p className="text-center text-gray-700 text-lg mb-6">
                  {result.loan_status === 1 
                    ? 'Congratulations! Your loan application has been approved.'
                    : 'Unfortunately, your loan application does not meet our current criteria.'}
                </p>

                {result.loan_status === 1 && result.regression_prediction && (
                  <div className="bg-white p-6 rounded-xl shadow-md">
                    <div className="text-center">
                      <p className="text-gray-600 text-sm mb-2">Recommended Loan Amount</p>
                      <p className="text-4xl font-bold text-green-600">
                        {formatCurrency(result.regression_prediction)}
                      </p>
                      <p className="text-gray-500 text-sm mt-2">
                        Based on your financial profile and credit score
                      </p>
                    </div>
                  </div>
                )}

                {result.loan_status === 0 && (
                  <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                      <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                      How to Improve Your Chances
                    </h3>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Improve your CIBIL score (aim for 650+)</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Reduce your debt-to-income ratio</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Increase your asset base</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-orange-500 mr-2">•</span>
                        <span>Consider applying with a co-applicant</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={resetForm}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
                >
                  New Application
                </button>
              </div>

              {/* Application Summary */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="font-semibold text-gray-800 mb-4 text-lg">Application Summary</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Annual Income</p>
                    <p className="font-semibold">{formatCurrency(formData.income_annum)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Requested Amount</p>
                    <p className="font-semibold">{formatCurrency(formData.loan_amount)}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">CIBIL Score</p>
                    <p className="font-semibold">{formData.cibil_score}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Loan Term</p>
                    <p className="font-semibold">{formData.loan_term} years</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-600 text-sm">
          <p>Powered by Random Forest ML Model (98% Accuracy) • Secure & Confidential</p>
          <p className="mt-2">© 2026 Smart Loan Approval System. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default App;