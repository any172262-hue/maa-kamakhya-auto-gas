import { useState, useMemo } from 'react';
import { calculateFuelCosts, VEHICLE_PRESETS } from '../utils/calculator';
import { sanitizeCalculatorNumber, VALIDATION_LIMITS } from '../utils/validation';

export function useSavingsCalculator(initialValues = {}) {
  const limits = VALIDATION_LIMITS.CALCULATOR;
  const [distance, setDistance] = useState(
    sanitizeCalculatorNumber(initialValues.distance, { ...limits.distance, fallback: limits.distance.default })
  );
  const [petrolPrice, setPetrolPrice] = useState(
    sanitizeCalculatorNumber(initialValues.petrolPrice, { ...limits.petrolPrice, fallback: limits.petrolPrice.default })
  );
  const [cngPrice, setCngPrice] = useState(
    sanitizeCalculatorNumber(initialValues.cngPrice, { ...limits.cngPrice, fallback: limits.cngPrice.default })
  );
  const [petrolMileage, setPetrolMileage] = useState(
    sanitizeCalculatorNumber(initialValues.petrolMileage, { ...limits.petrolMileage, fallback: limits.petrolMileage.default })
  );
  const [cngMileage, setCngMileage] = useState(
    sanitizeCalculatorNumber(initialValues.cngMileage, { ...limits.cngMileage, fallback: limits.cngMileage.default })
  );
  const [activePreset, setActivePreset] = useState('commercial');

  const results = useMemo(() => {
    return calculateFuelCosts({
      distance: distance === '' ? 0 : distance,
      petrolPrice,
      cngPrice,
      petrolMileage,
      cngMileage
    });
  }, [distance, petrolPrice, cngPrice, petrolMileage, cngMileage]);

  const handleDistanceChange = (val) => {
    if (val === '' || val === null || val === undefined) {
      setDistance('');
      return;
    }
    const num = Number(val);
    if (!Number.isFinite(num)) return;
    setDistance(Math.min(limits.distance.max, Math.max(0, num)));
  };

  const handlePetrolPriceChange = (val) => {
    const raw = Number(val);
    if (!Number.isFinite(raw)) return;
    setPetrolPrice(Math.max(1, Math.min(300, raw)));
  };

  const handleCngPriceChange = (val) => {
    const raw = Number(val);
    if (!Number.isFinite(raw)) return;
    setCngPrice(Math.max(1, Math.min(300, raw)));
  };

  const handlePetrolMileageChange = (val) => {
    const raw = Number(val);
    if (!Number.isFinite(raw)) return;
    setPetrolMileage(Math.max(0.5, Math.min(100, raw)));
    setActivePreset('custom');
  };

  const handleCngMileageChange = (val) => {
    const raw = Number(val);
    if (!Number.isFinite(raw)) return;
    setCngMileage(Math.max(0.5, Math.min(100, raw)));
    setActivePreset('custom');
  };

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setDistance(preset.distance);
    setPetrolMileage(preset.petrolMileage);
    setCngMileage(preset.cngMileage);
  };

  const resetDefaults = () => {
    setActivePreset('commercial');
    setDistance(5000);
    setPetrolPrice(107);
    setCngPrice(91);
    setPetrolMileage(15);
    setCngMileage(27);
  };

  return {
    distance,
    petrolPrice,
    cngPrice,
    petrolMileage,
    cngMileage,
    activePreset,
    applyPreset,
    presets: VEHICLE_PRESETS,
    setDistance: handleDistanceChange,
    setPetrolPrice: handlePetrolPriceChange,
    setCngPrice: handleCngPriceChange,
    setPetrolMileage: handlePetrolMileageChange,
    setCngMileage: handleCngMileageChange,
    resetDefaults,
    ...results
  };
}
