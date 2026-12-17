import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ArrowRight, ArrowLeft, Send, CheckCircle, Search, CreditCard, Truck } from 'lucide-react';
import { AcceptedPaymentsStrip } from './PaymentIcons';
import PhoneOtpStep from './PhoneOtpStep';
import { AuthContext } from '../context/AuthContext';
import API from '../utils/api';
import { Country, State, City } from 'country-state-city';

import leafIcon from '../assets/leaf.webp';
import fullNameIcon from '../assets/fullname.webp';
import houseNameIcon from '../assets/housename.webp';
import postOfficeIcon from '../assets/postoffice.webp';
import districtIcon from '../assets/district.webp';
import pincodeIcon from '../assets/pincode.webp';
import phoneNumberIcon from '../assets/phonenumber.webp';
import productIcon from '../assets/product.webp';
import quantityIcon from '../assets/quantity.webp';
import totalAmountIcon from '../assets/totalamount.webp';

// Predefined mapping of Kerala districts to major cities/towns
const KERALA_DISTRICTS = {
  'Alappuzha': ['Alappuzha', 'Kayamkulam', 'Cherthala', 'Haripad', 'Mavelikkara', 'Chengannur', 'Kuttanad', 'Ambalappuzha'],
  'Ernakulam': ['Kochi', 'Aluva', 'Muvattupuzha', 'Angamaly', 'Perumbavoor', 'Kothamangalam', 'Tripunithura', 'Kalamassery', 'Piravom'],
  'Idukki': ['Thodupuzha', 'Kattappana', 'Munnar', 'Adimali', 'Nedumkandam', 'Peermade', 'Devikulam'],
  'Kannur': ['Kannur', 'Thalassery', 'Payyannur', 'Taliparamba', 'Mattannur', 'Iritty', 'Alakode'],
  'Kasaragod': ['Kasaragod', 'Kanhangad', 'Nileshwaram', 'Uppala', 'Kumbla', 'Manjeshwar'],
  'Kollam': ['Kollam', 'Karunagappally', 'Paravur', 'Punalur', 'Kottarakkara', 'Chathannoor'],
  'Kottayam': ['Kottayam', 'Changanassery', 'Pala', 'Vaikom', 'Kanjirappally', 'Ettumanoor', 'Pampady'],
  'Kozhikode': ['Kozhikode', 'Vadakara', 'Koyilandy', 'Ramanattukara', 'Feroke', 'Koduvally', 'Thamarassery'],
  'Malappuram': ['Malappuram', 'Manjeri', 'Tirur', 'Ponnani', 'Kottakkal', 'Perinthalmanna', 'Nilambur', 'Valanchery', 'Edappal'],
  'Palakkad': ['Palakkad', 'Ottapalam', 'Shornur', 'Chittur', 'Mannarkkad', 'Cherpulassery', 'Alathur', 'Vadakkencherry'],
  'Pathanamthitta': ['Pathanamthitta', 'Adoor', 'Thiruvalla', 'Pandalam', 'Ranni', 'Kozhenchery', 'Konni'],
  'Thiruvananthapuram': ['Thiruvananthapuram', 'Neyyattinkara', 'Attingal', 'Varkala', 'Nedumangad', 'Kazhakkoottam'],
  'Thrissur': ['Thrissur', 'Guruvayur', 'Kunnamkulam', 'Chalakudy', 'Kodungallur', 'Irinjalakuda', 'Chavakkad', 'Wadakkanchery'],
  'Wayanad': ['Kalpetta', 'Mananthavady', 'Sulthan Bathery', 'Vythiri', 'Meppadi']
};

const OrderModal = ({ product, cartItems, initialQuantity = 1, onOrderSuccess, onClose }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [pinValidating, setPinValidating] = useState(false);
  const [pinValid, setPinValid] = useState(null); // null=unchecked, true=valid, false=invalid
  const isCartCheckout = Array.isArray(cartItems) && cartItems.length > 0;

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    alternatePhone: '',
    email: '',
    address: '',
    landmark: '',
    district: '',
    state: '',
    country: '',
    pinCode: '',
    city: '',
  });

  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    email: '',
    phone: '',
    alternatePhone: '',
    address: '',
    landmark: '',
    district: '',
    state: '',
    country: '',
    pinCode: '',
    city: '',
  });

  const [quantity, setQuantity] = useState(Math.max(1, Number(initialQuantity) || 1));
  const [selectedPayMethod, setSelectedPayMethod] = useState('upi');

  // country-state-city state
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedCountryCode, setSelectedCountryCode] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState('');

  // Searchable District dropdown state
  const [districtSearch, setDistrictSearch] = useState('');
  const [isDistrictDropdownOpen, setIsDistrictDropdownOpen] = useState(false);

  // Address Options states
  const [savedAddress, setSavedAddress] = useState(user?.address || '');

  // Prefill details if user is logged in
  useEffect(() => {
    const allCountries = Country.getAllCountries();
    setCountries(allCountries);

    // Default to India
    const defaultCountry = allCountries.find((c) => c.isoCode === 'IN');
    if (defaultCountry) {
      setSelectedCountryCode('IN');
      const countryStates = State.getStatesOfCountry('IN');
      setStates(countryStates);

      // Default to Kerala
      const defaultState = countryStates.find((s) => s.isoCode === 'KL');
      if (defaultState) {
        setSelectedStateCode('KL');

        setFormData((prev) => ({
          ...prev,
          name: user ? user.name || '' : '',
          email: user ? user.email || '' : '',
          phone: user ? user.phone || '' : '',
          country: defaultCountry.name,
          state: defaultState.name,
        }));
      }
    }
  }, [user]);

  // If savedAddress changes when user state resolves
  useEffect(() => {
    if (user?.address) {
      setSavedAddress(user.address);
    }
  }, [user]);

  const validateField = (name, value) => {
    let err = '';
    if (name === 'name' && !value.trim()) err = 'Name is required.';
    if (name === 'email' && value) {
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(value)) err = 'Invalid email.';
    }
    if (name === 'phone') {
      if (!value) err = 'Mobile is required.';
      else if (selectedCountryCode === 'IN' && !/^\d{10}$/.test(value)) err = 'Must be exactly 10 digits.';
    }
    if (name === 'alternatePhone' && selectedCountryCode === 'IN' && value) {
      if (!/^\d{10}$/.test(value)) err = 'Must be exactly 10 digits.';
      else if (value === formData.phone) err = 'Cannot match primary mobile.';
    }
    if (name === 'address' && !value.trim()) err = 'Shipping address is required.';
    if (name === 'pinCode') {
      if (!value) err = 'PIN is required.';
      else if (selectedCountryCode === 'IN' && !/^\d{6}$/.test(value)) err = 'Must be 6 digits.';
      else if (pinValid === false) err = 'Invalid PIN code. Please enter a valid one.';
    }
    if (name === 'country' && !value) err = 'Country is required.';
    if (name === 'state' && !value) err = 'State is required.';
    if (name === 'district' && !value) err = 'District is required.';
    if (name === 'city' && formData.state === 'Kerala' && !value) err = 'City/Town is required.';
    return err;
  };

  // Live pincode validation via Indian Postal API
  const validatePinCode = async (pin) => {
    if (selectedCountryCode !== 'IN' || !/^\d{6}$/.test(pin)) return;
    setPinValidating(true);
    setPinValid(null);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data[0]?.Status === 'Success' && data[0]?.PostOffice?.length > 0) {
        const po = data[0].PostOffice[0];
        setPinValid(true);
        // Auto-fill district, state, city from API response
        setFormData(prev => ({
          ...prev,
          state: po.State || prev.state,
          district: po.District || prev.district,
          city: po.Block || po.Name || prev.city,
        }));
        // Update state dropdown selection
        const matchedState = states.find(s => s.name === po.State);
        if (matchedState) setSelectedStateCode(matchedState.isoCode);
        setFieldErrors(prev => ({ ...prev, pinCode: '' }));
      } else {
        setPinValid(false);
        setFieldErrors(prev => ({ ...prev, pinCode: 'Invalid PIN code. Please enter a valid one.' }));
      }
    } catch {
      // Do not block checkout when the external postal API is unreachable or slow
      setPinValid(null);
      setFieldErrors(prev => ({ ...prev, pinCode: '' }));
    } finally {
      clearTimeout(timeoutId);
      setPinValidating(false);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // For pinCode: reset validity on each keystroke, then validate when 6 digits
    if (name === 'pinCode') {
      setPinValid(null);
      if (/^\d{6}$/.test(value)) {
        validatePinCode(value);
      } else {
        const err = validateField(name, value);
        setFieldErrors((prev) => ({ ...prev, [name]: err }));
      }
    } else {
      const err = validateField(name, value);
      setFieldErrors((prev) => ({ ...prev, [name]: err }));
    }
    setError('');
  };


  const handleQuantityChange = (val) => {
    if (quantity + val >= 1) {
      setQuantity(quantity + val);
    }
  };

  const handleCountryChange = (e) => {
    const countryName = e.target.value;
    const countryObj = countries.find((c) => c.name === countryName);

    if (countryObj) {
      setSelectedCountryCode(countryObj.isoCode);
      const countryStates = State.getStatesOfCountry(countryObj.isoCode);
      setStates(countryStates);
      setSelectedStateCode('');
      setFormData((prev) => ({
        ...prev,
        country: countryName,
        state: '',
        district: '',
        city: '',
      }));
    } else {
      setSelectedCountryCode('');
      setStates([]);
      setSelectedStateCode('');
      setFormData((prev) => ({
        ...prev,
        country: '',
        state: '',
        district: '',
        city: '',
      }));
    }
  };

  const handleStateChange = (e) => {
    const stateName = e.target.value;
    const stateObj = states.find((s) => s.name === stateName);

    if (stateObj) {
      setSelectedStateCode(stateObj.isoCode);
      setFormData((prev) => ({
        ...prev,
        state: stateName,
        district: '',
        city: '',
      }));
    } else {
      setSelectedStateCode('');
      setFormData((prev) => ({
        ...prev,
        state: '',
        district: '',
        city: '',
      }));
    }
  };

  const validateStep1 = () => {
    const errors = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      phone: validateField('phone', formData.phone),
      alternatePhone: validateField('alternatePhone', formData.alternatePhone),
      address: validateField('address', formData.address),
      pinCode: validateField('pinCode', formData.pinCode),
      country: validateField('country', formData.country),
      state: validateField('state', formData.state),
      district: validateField('district', formData.district),
      city: validateField('city', formData.city),
    };

    setFieldErrors(errors);
    const hasErrors = Object.values(errors).some(err => err !== '');
    return !hasErrors;
  };

  const nextStep = () => {
    if (step === 1) {
      // Block if PIN is still being validated
      if (pinValidating) {
        setError('Please wait — verifying PIN code...');
        return;
      }
      // Block if PIN is invalid (only for India)
      if (selectedCountryCode === 'IN' && formData.pinCode && pinValid === false) {
        setFieldErrors(prev => ({ ...prev, pinCode: 'Invalid PIN code. Please enter a valid one.' }));
        return;
      }
      if (validateStep1()) {
        // Save address to localStorage and user context when continuing to summary
        const compositeAddress = [
          formData.address,
          formData.landmark,
          formData.district,
          formData.state,
          formData.pinCode
        ].filter(Boolean).join(', ');

        if (compositeAddress) {
          setSavedAddress(compositeAddress);
          if (user) {
            user.address = compositeAddress;
          }
          const stored = JSON.parse(localStorage.getItem('userInfo'));
          if (stored) {
            stored.address = compositeAddress;
            localStorage.setItem('userInfo', JSON.stringify(stored));
          }
        }

        setStep(2);
      }
    }
  };

  const prevStep = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  const [waUrl, setWaUrl] = useState('');
  const [paymentResult, setPaymentResult] = useState(null);

  const checkoutItems = isCartCheckout
    ? cartItems
    : product
      ? [{ ...product, image: product.images?.[0], quantity }]
      : [];
  const primaryProduct = checkoutItems[0] || {};
  const totalQuantity = checkoutItems.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const handleRazorpayPayment = async (preferredMethod = selectedPayMethod) => {
    setError('');
    const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!razorpayKeyId) {
      setError('Payment gateway is not configured. Please try again later.');
      return;
    }

    if (typeof window === 'undefined' || !window.Razorpay) {
      setError('Razorpay checkout failed to load. Please refresh the page and try again.');
      return;
    }

    const compositedAddress = formData.city
      ? `${formData.address}, ${formData.city}`
      : formData.address;

    setLoading(true);
    try {
      const { data: orderData } = await API.post('/create-order', {
        productId: primaryProduct._id,
        productName: primaryProduct.name,
        quantity: totalQuantity,
        items: checkoutItems.map((i) => ({
          productId: i._id,
          productName: i.name,
          quantity: i.quantity || 1,
        })),
        currency: 'INR',
        receipt: `agadi_${Date.now()}`,
        customerDetails: {
          user: user?._id || null,
          ...formData,
          address: compositedAddress,
        },
      });

      const methodOrderMap = {
        upi: ['upi', 'card', 'wallet', 'netbanking'],
        card: ['card', 'upi', 'wallet', 'netbanking'],
        wallet: ['wallet', 'upi', 'card', 'netbanking'],
        netbanking: ['netbanking', 'upi', 'card', 'wallet'],
      };

      const options = {
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Agadi Naturals',
        description:
          checkoutItems.length > 1
            ? `${primaryProduct.name} + ${checkoutItems.length - 1} more`
            : primaryProduct.name || 'Agadi Choornam',
        order_id: orderData.order_id,
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
          method: preferredMethod || 'upi',
        },
        config: {
          display: {
            sequence: methodOrderMap[preferredMethod] || methodOrderMap.upi,
            preferences: { show_default_blocks: true },
          },
        },
        notes: {
          address: compositedAddress,
          district: formData.district,
          state: formData.state,
          pinCode: formData.pinCode,
        },
        theme: {
          color: '#5b6e31',
        },
        handler: async (response) => {
          try {
            const { data: verifyData } = await API.post('/verify-payment', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (!verifyData?.success) {
              setError(verifyData?.message || 'Payment verification failed.');
              setLoading(false);
              return;
            }

            if (user) {
              user.address = [compositedAddress, formData.landmark, formData.district, formData.state, formData.pinCode].filter(Boolean).join(', ');
              const stored = JSON.parse(localStorage.getItem('userInfo'));
              if (stored) {
                stored.address = user.address;
                localStorage.setItem('userInfo', JSON.stringify(stored));
              }
            }

            const calcTotalPrice = orderData.amount / 100;
            const ownerWhatsApp = '919539416003';

            const itemsSummary = checkoutItems
              .map((item) => `${item.name} × ${item.quantity || 1}`)
              .join(', ');

            const waMessage = [
              `🌿 *_AGADI CHOORNAM_*`,
              `*_PAID ORDER CONFIRMATION_*`,
              ``,
              `👤 Full Name: ${formData.name}`,
              `🏠 House Name: ${formData.address}${formData.landmark ? ` (${formData.landmark})` : ''}`,
              `📮 Post Office: ${formData.city || ''}`,
              `📍 District: ${formData.district || ''}`,
              `📌 Pincode: ${formData.pinCode || ''}`,
              `📞 Phone Number: ${formData.phone}${formData.alternatePhone ? ` / ${formData.alternatePhone}` : ''}`,
              ``,
              `🛒 *Product:* ${itemsSummary}`,
              `📦 *Quantity:* ${totalQuantity}`,
              `💰 *Total Paid:* ₹${calcTotalPrice}`,
              `✅ *Payment Status:* PAID (Razorpay)`,
              `🧾 *Payment ID:* ${response.razorpay_payment_id}`,
              `🆔 *Order ID:* ${response.razorpay_order_id}`,
              ``,
              `🌿 _Thank you for choosing Agadi Choornam!_`,
            ].join('\n');

            const url = `https://api.whatsapp.com/send?phone=${ownerWhatsApp}&text=${encodeURIComponent(waMessage)}`;
            setWaUrl(url);

            if (!verifyData?.orderUpdated) {
              await API.post('/orders', {
                user: user?._id || null,
                ...formData,
                address: compositedAddress,
                productId: primaryProduct._id,
                quantity: totalQuantity,
                paymentMethod: 'Razorpay',
                paymentStatus: 'Paid',
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            }

            if (typeof onOrderSuccess === 'function') {
              onOrderSuccess();
            }

            const confirmedOrderPayload = {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              amount: orderData.amount / 100,
              createdAt: new Date().toISOString(),
              waUrl: url,
              items: checkoutItems.map((i) => ({
                _id: i._id,
                name: i.name,
                price: i.price,
                quantity: i.quantity || 1,
                image: i.image || i.images?.[0],
              })),
              customer: {
                name: formData.name,
                phone: formData.phone,
                alternatePhone: formData.alternatePhone,
                email: formData.email,
                address: compositedAddress,
                landmark: formData.landmark,
                district: formData.district,
                state: formData.state || 'Kerala',
                pinCode: formData.pinCode,
              },
            };

            try {
              localStorage.setItem('agadi_last_order', JSON.stringify(confirmedOrderPayload));
              const existingOrders = JSON.parse(localStorage.getItem('agadi_my_orders') || '[]');
              const updatedOrders = [
                confirmedOrderPayload,
                ...(Array.isArray(existingOrders)
                  ? existingOrders.filter((o) => o.orderId !== confirmedOrderPayload.orderId)
                  : []),
              ].slice(0, 20);
              localStorage.setItem('agadi_my_orders', JSON.stringify(updatedOrders));
            } catch {}

            setPaymentResult({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              amount: orderData.amount / 100,
            });
            setLoading(false);
            if (typeof onClose === 'function') onClose();
            navigate('/order-confirmed', { state: { order: confirmedOrderPayload } });
          } catch (verifyErr) {
            setError(verifyErr.response?.data?.message || 'Payment verification failed. Please contact support.');
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment was cancelled. Please complete the payment to place your order.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setLoading(false);
        setError(response.error?.description || 'Payment failed. Please try again.');
      });
      rzp.open();
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Unable to initiate payment. Please try again.');
    }
  };

  const totalPrice = checkoutItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * (item.quantity || 1),
    0
  );

  // Searchable districts logic
  const getDistrictOptions = () => {
    if (formData.state === 'Kerala') {
      return Object.keys(KERALA_DISTRICTS);
    }
    // For other states, return city names of that state as potential districts/cities
    return City.getCitiesOfState(selectedCountryCode, selectedStateCode).map(c => c.name);
  };

  const districtOptions = getDistrictOptions();
  const filteredDistrictOptions = districtOptions.filter(d =>
    d.toLowerCase().includes(districtSearch.toLowerCase())
  );

  // Sync district search input with form state
  useEffect(() => {
    setDistrictSearch(formData.district);
  }, [formData.district]);

  // Cities logic
  const getCityOptions = () => {
    if (formData.state === 'Kerala' && formData.district) {
      return KERALA_DISTRICTS[formData.district] || [];
    }
    return [];
  };
  const cityOptions = getCityOptions();

  return (
    <div className="modal-overlay order-page-overlay">
      <div className="modal-container order-page-container" style={{ maxWidth: '540px' }}>
        <button onClick={onClose} className="modal-close" aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="modal-body" style={{ padding: '20px 24px' }}>
          {step >= 1 && (
            <>
              <div className="checkout-free-shipping-banner">
                <Truck size={18} strokeWidth={2.2} />
                <span>Free Shipping On All Orders</span>
              </div>

              {/* Header */}
              <div className="modal-header" style={{ marginBottom: '14px' }}>
                <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <img src={leafIcon} alt="" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                  <span>Place Your Order</span>
                </h3>
                <p style={{ fontSize: '0.78rem', margin: 0 }}>
                  {step === 1 && 'Enter your contact and shipping details.'}
                  {step === 2 && 'Review your order and confirm quantity.'}
                  {step === 3 && (paymentResult ? 'Payment confirmed! Thank you for your order.' : 'Order submitted! Connecting to WhatsApp...')}
                </p>
              </div>
            </>
          )}

          {/* Step Indicators */}
          {step >= 1 && step <= 2 && (
            <div className="order-steps" style={{ marginBottom: '16px' }}>
              <div className="order-step-item">
                <div className={`order-step-circle ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>1</div>
                <div className={`order-step-line ${step > 1 ? 'done' : ''}`}></div>
              </div>
              <div className="order-step-item" style={{ flex: 'none' }}>
                <div className={`order-step-circle ${step >= 2 ? 'active' : ''}`}>2</div>
              </div>
            </div>
          )}

          {step === 0 && (
            <PhoneOtpStep
              initialPhone={formData.phone}
              onVerified={(verifiedPhone) => {
                setFormData((prev) => ({ ...prev, phone: verifiedPhone }));
                setFieldErrors((prev) => ({ ...prev, phone: '' }));
                setStep(1);
              }}
            />
          )}

          {error && <div className="alert alert-danger" style={{ fontSize: '0.8rem', padding: '8px 12px', marginBottom: '12px' }}>{error}</div>}

          {/* Modal Steps content */}
          {step === 1 && (
            <div className="order-form compact-form">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="name" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={fullNameIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    required
                  />
                  {fieldErrors.name && <span className="field-error-msg">{fieldErrors.name}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="email" style={{ fontSize: '0.72rem', marginBottom: '3px' }}>Email Address (Optional)</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                  />
                  {fieldErrors.email && <span className="field-error-msg">{fieldErrors.email}</span>}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="phone" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={phoneNumberIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit number"
                    maxLength={10}
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    required
                  />
                  {fieldErrors.phone && <span className="field-error-msg">{fieldErrors.phone}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="alternatePhone" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={phoneNumberIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', opacity: 0.7 }} />
                    Alternate Mobile
                  </label>
                  <input
                    type="tel"
                    id="alternatePhone"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="10-digit number"
                    maxLength={10}
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                  />
                  {fieldErrors.alternatePhone && <span className="field-error-msg">{fieldErrors.alternatePhone}</span>}
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '10px' }}>
                <label htmlFor="address" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <img src={houseNameIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                  House Name / Shipping Address *
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House name, building name, street..."
                  rows={1.5}
                  style={{ resize: 'none', padding: '8px 12px', fontSize: '0.85rem' }}
                  required
                />
                {fieldErrors.address && <span className="field-error-msg">{fieldErrors.address}</span>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="landmark" style={{ fontSize: '0.72rem', marginBottom: '3px' }}>Landmark</label>
                  <input
                    type="text"
                    id="landmark"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="e.g. Near Post Office"
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                  />
                  {fieldErrors.landmark && <span className="field-error-msg">{fieldErrors.landmark}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="pinCode" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={pincodeIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                    PIN / ZIP Code *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      id="pinCode"
                      name="pinCode"
                      value={formData.pinCode}
                      onChange={handleChange}
                      placeholder="Enter 6-digit PIN code"
                      maxLength={6}
                      style={{
                        padding: '8px 36px 8px 12px',
                        fontSize: '0.85rem',
                        width: '100%',
                        borderColor: pinValid === true ? '#16a34a' : pinValid === false ? '#dc2626' : undefined,
                        boxShadow: pinValid === true ? '0 0 0 2px rgba(22,163,74,0.15)' : pinValid === false ? '0 0 0 2px rgba(220,38,38,0.15)' : undefined,
                      }}
                      required
                    />
                    {/* Status icon inside input */}
                    <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', lineHeight: 1 }}>
                      {pinValidating && <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>⏳</span>}
                      {!pinValidating && pinValid === true && <span style={{ color: '#16a34a' }}>✓</span>}
                      {!pinValidating && pinValid === false && <span style={{ color: '#dc2626' }}>✗</span>}
                    </span>
                  </div>
                  {pinValidating && <span style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '3px', display: 'block' }}>Verifying PIN code...</span>}
                  {!pinValidating && pinValid === true && formData.district && (
                    <span style={{ fontSize: '0.72rem', color: '#16a34a', marginTop: '3px', display: 'block' }}>
                      ✓ Valid PIN — {formData.district}, {formData.state}
                    </span>
                  )}
                  {fieldErrors.pinCode && <span className="field-error-msg">{fieldErrors.pinCode}</span>}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="country" style={{ fontSize: '0.72rem', marginBottom: '3px' }}>Country *</label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleCountryChange}
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    required
                  >
                    <option value="">Select Country</option>
                    {countries.map((c) => (
                      <option key={c.isoCode} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.country && <span className="field-error-msg">{fieldErrors.country}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="state" style={{ fontSize: '0.72rem', marginBottom: '3px' }}>State *</label>
                  <select
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleStateChange}
                    style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                    required
                    disabled={!selectedCountryCode}
                  >
                    <option value="">Select State</option>
                    {states.map((s) => (
                      <option key={s.isoCode} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.state && <span className="field-error-msg">{fieldErrors.state}</span>}
                </div>
              </div>

              {/* District and City Selection Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }} className="form-row">
                <div className="form-group" style={{ marginBottom: 0, position: 'relative' }}>
                  <label htmlFor="district" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={districtIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                    District *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      id="district"
                      className="district-search-input"
                      placeholder="Search / select district"
                      value={districtSearch}
                      onChange={(e) => {
                        setDistrictSearch(e.target.value);
                        setIsDistrictDropdownOpen(true);
                        setFormData(prev => ({ ...prev, district: '' }));
                      }}
                      onFocus={() => setIsDistrictDropdownOpen(true)}
                      onBlur={() => {
                        setTimeout(() => setIsDistrictDropdownOpen(false), 200);
                      }}
                      style={{ padding: '10px 12px 10px 36px', fontSize: '0.9rem' }}
                      disabled={!selectedStateCode}
                    />
                    <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                  </div>

                  {isDistrictDropdownOpen && filteredDistrictOptions.length > 0 && (
                    <ul className="modal-combobox-dropdown" style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: 0,
                      right: 0,
                      maxHeight: '140px',
                      overflowY: 'auto',
                      background: '#fff',
                      border: '1.5px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      zIndex: 1100,
                      listStyle: 'none',
                      padding: 0,
                      margin: '0 0 4px',
                      boxShadow: 'var(--shadow-lg)'
                    }}>
                      {filteredDistrictOptions.map(opt => (
                        <li
                          key={opt}
                          onMouseDown={() => {
                            setFormData(prev => ({ ...prev, district: opt, city: '' }));
                            setDistrictSearch(opt);
                            setIsDistrictDropdownOpen(false);
                            setFieldErrors(prev => ({ ...prev, district: '' }));
                          }}
                          style={{
                            padding: '8px 12px',
                            cursor: 'pointer',
                            borderBottom: '1px solid var(--border-color)',
                            fontSize: '0.8rem',
                            textAlign: 'left'
                          }}
                          className="combobox-item"
                        >
                          {opt}
                        </li>
                      ))}
                    </ul>
                  )}
                  {fieldErrors.district && <span className="field-error-msg">{fieldErrors.district}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="city" style={{ fontSize: '0.72rem', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <img src={postOfficeIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain' }} />
                    Post Office / Town {formData.state === 'Kerala' && '*'}
                  </label>
                  {formData.state === 'Kerala' ? (
                    <select
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                      required
                      disabled={!formData.district}
                    >
                      <option value="">Select Post Office / Town</option>
                      {cityOptions.map((cName) => (
                        <option key={cName} value={cName}>
                          {cName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city / post office"
                      style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                      disabled={!selectedStateCode}
                    />
                  )}
                  {fieldErrors.city && <span className="field-error-msg">{fieldErrors.city}</span>}
                </div>
              </div>

              {/* Checkout Address Management (For logged-in users) */}
              {user && savedAddress && (
                <div className="checkout-saved-address-container" style={{
                  borderTop: '1px solid var(--border-color)',
                  paddingTop: '10px',
                  marginTop: '10px',
                  textAlign: 'left'
                }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: '700', color: 'var(--primary-green)', display: 'block', marginBottom: '4px' }}>
                    Saved Address Options
                  </span>
                  <div style={{
                    border: '1.5px solid var(--primary-green)',
                    background: '#f4fbf7',
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-color)', margin: 0, fontWeight: '500', lineHeight: 1.4 }}>
                        {savedAddress}
                      </p>
                      <span style={{
                        background: 'var(--primary-green)',
                        color: '#fff',
                        fontSize: '0.6rem',
                        padding: '1px 5px',
                        borderRadius: '100px',
                        fontWeight: '700',
                        marginLeft: '8px',
                        flexShrink: 0
                      }}>Active</span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const parts = savedAddress.split(',').map(p => p.trim());
                          // Guess parts: address, landmark, district, state, pin
                          setFormData(prev => ({
                            ...prev,
                            address: parts[0] || '',
                            landmark: parts[1] || '',
                            district: parts[2] || '',
                            state: parts[3] || 'Kerala',
                            pinCode: parts[4] || ''
                          }));
                          setDistrictSearch(parts[2] || '');
                        }}
                        className="btn-link"
                        style={{ fontSize: '0.7rem', color: 'var(--primary-green)', fontWeight: '600', textDecoration: 'underline' }}
                      >
                        Edit Saved
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm('Delete this saved address?')) {
                            setSavedAddress('');
                            if (user) {
                              user.address = '';
                              const stored = JSON.parse(localStorage.getItem('userInfo'));
                              if (stored) {
                                stored.address = '';
                                localStorage.setItem('userInfo', JSON.stringify(stored));
                              }
                            }
                          }
                        }}
                        className="btn-link"
                        style={{ fontSize: '0.7rem', color: '#dc2626', fontWeight: '600', textDecoration: 'underline' }}
                      >
                        Delete Address
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({
                            ...prev,
                            address: '',
                            landmark: '',
                            district: '',
                            city: '',
                            pinCode: ''
                          }));
                          setDistrictSearch('');
                        }}
                        className="btn-link"
                        style={{ fontSize: '0.7rem', color: 'var(--secondary-green)', fontWeight: '600', textDecoration: 'underline' }}
                      >
                        Add New
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <button onClick={nextStep} className="btn btn-primary" style={{ width: '100%', marginTop: '14px', padding: '10px 20px', fontSize: '0.85rem' }}>
                <span>Continue to Summary</span>
                <ArrowRight size={16} />
              </button>

              <AcceptedPaymentsStrip />
            </div>
          )}

          {step === 2 && (
            <div className="order-summary" style={{ textAlign: 'left' }}>
              {/* Product Info Card(s) */}
              {isCartCheckout ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {checkoutItems.map((item) => (
                    <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img
                          src={item.image || '/images/product-pouch.webp'}
                          alt={item.name}
                          style={{ width: '48px', height: '48px', objectFit: 'contain', backgroundColor: 'white', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '2px' }}
                        />
                        <div>
                          <div style={{ color: 'var(--primary-green)', fontSize: '0.88rem', fontWeight: '700' }}>{item.name}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Qty: {item.quantity} × ₹{item.price}</div>
                        </div>
                      </div>
                      <div style={{ fontWeight: '700', color: 'var(--primary-green)', fontSize: '0.9rem' }}>
                        ₹{Number(item.price) * (item.quantity || 1)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', gap: '12px', padding: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', marginBottom: '16px', backgroundColor: 'var(--card-bg)' }}>
                    <img
                      src={primaryProduct.image || '/images/product-pouch.webp'}
                      alt={primaryProduct.name}
                      style={{ width: '70px', height: '70px', objectFit: 'contain', backgroundColor: 'white', borderRadius: '6px', border: '1px solid var(--border-color)', padding: '2px' }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://placehold.co/100x100/f0f3ee/2f4f1e?text=Agadi';
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <img src={productIcon} alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                        <h4 style={{ color: 'var(--primary-green)', margin: 0, fontSize: '0.95rem', fontWeight: '700' }}>{primaryProduct.name}</h4>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>Authentic Ayurvedic Formulation</p>
                      <div style={{ fontWeight: '700', color: 'var(--primary-green)', marginTop: '4px', fontSize: '0.9rem' }}>₹{primaryProduct.price} each</div>
                    </div>
                  </div>

                  {/* Quantity Select */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span style={{ fontWeight: '600', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <img src={quantityIcon} alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                      Select Quantity:
                    </span>
                    <div className="qty-control">
                      <button type="button" onClick={() => handleQuantityChange(-1)} className="qty-btn" disabled={quantity <= 1}>-</button>
                      <span className="qty-val">{quantity}</span>
                      <button type="button" onClick={() => handleQuantityChange(1)} className="qty-btn">+</button>
                    </div>
                  </div>
                </>
              )}

              {/* Pricing breakdown */}
              <div style={{ borderTop: '1px dashed var(--border-color)', borderBottom: '1px dashed var(--border-color)', padding: '10px 0', marginBottom: '16px' }}>
                <div className="order-summary-row" style={{ fontSize: '0.8rem', marginBottom: '6px' }}>
                  <span>Product Subtotal</span>
                  <span>{isCartCheckout ? `${totalQuantity} items` : `₹${primaryProduct.price} x ${quantity}`}</span>
                </div>
                <div className="order-summary-row" style={{ fontSize: '0.8rem', marginBottom: '6px' }}>
                  <span>Shipping Charges</span>
                  <span style={{ color: 'green', fontWeight: '600' }}>FREE</span>
                </div>
                <div className="order-summary-row order-summary-total" style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--primary-green)', marginTop: '4px', paddingTop: '4px', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <img src={totalAmountIcon} alt="" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                    Total Amount
                  </span>
                  <span>₹{totalPrice}</span>
                </div>
              </div>

              {/* Shipping Address Details Card with Icons */}
              <div style={{ marginBottom: '20px', background: '#f8faf7', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <img src={leafIcon} alt="" style={{ width: '16px', height: '16px', objectFit: 'contain' }} />
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--primary-green)', letterSpacing: '0.5px', fontWeight: '700', margin: 0 }}>
                    Order Shipping Details
                  </h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.82rem', color: 'var(--text-color)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img src={fullNameIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                    <span><strong>Full Name:</strong> {formData.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img src={houseNameIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                    <span><strong>House Name:</strong> {formData.address}{formData.landmark ? ` (${formData.landmark})` : ''}</span>
                  </div>
                  {formData.city && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img src={postOfficeIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                      <span><strong>Post Office:</strong> {formData.city}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img src={districtIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                    <span><strong>District:</strong> {formData.district}, {formData.state}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img src={pincodeIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                    <span><strong>Pincode:</strong> {formData.pinCode}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <img src={phoneNumberIcon} alt="" style={{ width: '15px', height: '15px', objectFit: 'contain', flexShrink: 0 }} />
                    <span><strong>Phone Number:</strong> {formData.phone} {formData.alternatePhone && `| Alt: ${formData.alternatePhone}`}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={prevStep} className="btn btn-outline" style={{ flexGrow: 1, padding: '10px', fontSize: '0.85rem' }} disabled={loading}>
                  <ArrowLeft size={16} />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRazorpayPayment()}
                  className="btn btn-primary"
                  style={{ flexGrow: 2, padding: '11px', fontSize: '0.9rem' }}
                  disabled={loading}
                >
                  {loading ? (
                    <span>Processing...</span>
                  ) : (
                    <>
                      <CreditCard size={16} />
                      <span>Pay Now • ₹{totalPrice}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ color: 'var(--primary-green)', marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                <CheckCircle size={60} fill="rgba(47, 79, 30, 0.1)" />
              </div>
              {paymentResult ? (
                <>
                  <h4 style={{ fontSize: '1.25rem', color: 'var(--primary-green)', marginBottom: '8px', fontWeight: '700' }}>Payment Successful!</h4>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 14px auto', fontSize: '0.85rem', lineHeight: 1.5 }}>
                    Your payment of ₹{paymentResult.amount} is verified and your order is saved. Opening WhatsApp to send your paid order details to our team (+91 9539416003).
                  </p>
                  <div style={{ background: '#f8faf7', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: '0.8rem', maxWidth: '360px', margin: '0 auto 16px auto', textAlign: 'left' }}>
                    <div><strong>Payment ID:</strong> {paymentResult.paymentId}</div>
                    <div><strong>Order ID:</strong> {paymentResult.orderId}</div>
                  </div>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ padding: '12px 24px', fontSize: '0.9rem', width: '100%', maxWidth: '280px', margin: '8px auto 0 auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <Send size={18} />
                      <span>Click to Open WhatsApp</span>
                    </a>
                  )}
                </>
              ) : (
                <>
                  <h4 style={{ fontSize: '1.25rem', color: 'var(--primary-green)', marginBottom: '8px', fontWeight: '700' }}>Order Details Ready!</h4>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto 16px auto', fontSize: '0.85rem', lineHeight: 1.5 }}>
                    Opening WhatsApp to send your order details directly to our support team (+91 9539416003).
                  </p>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                      style={{ padding: '12px 24px', fontSize: '0.9rem', width: '100%', maxWidth: '280px', margin: '8px auto 0 auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      <Send size={18} />
                      <span>Click to Open WhatsApp</span>
                    </a>
                  )}
                </>
              )}
              <style>{`
                @keyframes spin {
                  to { transform: rotate(360deg); }
                }
              `}</style>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderModal;
