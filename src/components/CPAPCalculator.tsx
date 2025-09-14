import React, { useState, useEffect } from 'react';
import type { CPAPModel, Battery, CalculationInput, CalculationResult } from '../types';
import { calculateCompatibleBatteries, getCPAPWattage } from '../utils/calculations';
import PrintableReport from './PrintableReport';
import cpapModelsData from '../data/cpap-models.json';
import batteriesData from '../data/batteries.json';

const CPAPCalculator: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<CPAPModel | null>(null);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customWattage, setCustomWattage] = useState<string>('');
  const [useHumidifier, setUseHumidifier] = useState<boolean>(false);
  const [useHeatedTube, setUseHeatedTube] = useState<boolean>(false);
  const [use12V, setUse12V] = useState<boolean>(false);
  const [minimumHours, setMinimumHours] = useState<number>(8);
  const [results, setResults] = useState<CalculationResult[]>([]);
  const [showResults, setShowResults] = useState<boolean>(false);

  const cpapModels: CPAPModel[] = cpapModelsData;
  const batteries: Battery[] = batteriesData;

  const handleModelChange = (modelId: string) => {
    if (modelId === 'custom') {
      setSelectedModel(null);
      setIsCustomMode(true);
    } else if (modelId === '') {
      setSelectedModel(null);
      setIsCustomMode(false);
      setCustomWattage(''); // Clear custom wattage when going back to default
    } else {
      const model = cpapModels.find(m => m.id === modelId) || null;
      setSelectedModel(model);
      setIsCustomMode(false);
      setCustomWattage(''); // Clear custom wattage when selecting a model
    }
  };

  const handleCalculate = () => {
    try {
      const input: CalculationInput = {
        cpapModel: selectedModel,
        customWattage: customWattage ? parseFloat(customWattage) : undefined,
        useHumidifier,
        useHeatedTube,
        use12V,
        minimumHours
      };

      const calculationResults = calculateCompatibleBatteries(batteries, input);
      setResults(calculationResults);
      setShowResults(true);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred during calculation');
    }
  };

  const getCurrentWattage = (): number | null => {
    if (customWattage) {
      return parseFloat(customWattage) || null;
    }
    if (selectedModel) {
      try {
        const input: CalculationInput = {
          cpapModel: selectedModel,
          customWattage: undefined,
          useHumidifier,
          useHeatedTube,
          use12V,
          minimumHours
        };
        return getCPAPWattage(input);
      } catch {
        return null;
      }
    }
    return null;
  };

  const currentWattage = getCurrentWattage();

  // Auto-recalculate when settings change (but only if we already have results)
  useEffect(() => {
    if (showResults && currentWattage) {
      handleCalculate();
    }
  }, [useHumidifier, useHeatedTube, use12V, minimumHours, customWattage, selectedModel]);

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="text-center mb-4">
          <div className="mb-3 d-flex justify-content-center gap-3 flex-wrap">
            <a
              href="https://github.com/thefern2/cpap-juice"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-dark btn-sm d-inline-flex align-items-center gap-2"
            >
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              thefern2/cpap-juice
            </a>
            <a
              href="https://www.ecoflow.com/au/blog/how-much-electricity-does-cpap-use"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-dark btn-sm d-inline-flex align-items-center gap-2"
            >
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zM7 6.5C7 7.328 6.552 8 6 8s-1-.672-1-1.5S5.448 5 6 5s1 .672 1 1.5zM4.285 9.567a.5.5 0 0 1 .683.183A3.498 3.498 0 0 0 8 11.5a3.498 3.498 0 0 0 3.032-1.75.5.5 0 1 1 .866.5A4.498 4.498 0 0 1 8 12.5a4.498 4.498 0 0 1-3.898-2.25.5.5 0 0 1 .183-.683zM10 8c-.552 0-1-.672-1-1.5S9.448 5 10 5s1 .672 1 1.5S10.552 8 10 8z"/>
              </svg>
              EcoFlow CPAP Power Guide
            </a>
          </div>
          <h1 className="h2 mb-3">
            CPAP Battery Calculator
          </h1>
          <p className="text-muted">
            Find the perfect portable battery for your CPAP machine
          </p>
        </div>

        <div className="row">
          {/* Input Form */}
          <div className="col-lg-6 mb-4">
            <div className="mb-3">
              <label className="form-label fw-semibold">
                CPAP Model
              </label>
              <select
                className="form-select"
                value={isCustomMode ? 'custom' : selectedModel?.id || ''}
                onChange={(e) => handleModelChange(e.target.value)}
              >
              <option value="">Select your CPAP model</option>
              {cpapModels.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.brand} {model.name}
                </option>
              ))}
              <option value="custom">Custom wattage</option>
            </select>
          </div>

            {isCustomMode && (
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Custom Power Consumption (Watts)
                </label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter power consumption in watts"
                  value={customWattage}
                  onChange={(e) => setCustomWattage(e.target.value)}
                />
              </div>
            )}

            {selectedModel && (
              <div className="mb-3">
                <label className="form-label fw-semibold mb-2">
                  Power Options
                </label>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={useHumidifier}
                    onChange={(e) => setUseHumidifier(e.target.checked)}
                  />
                  <label className="form-check-label">
                    Use humidifier
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={useHeatedTube}
                    onChange={(e) => setUseHeatedTube(e.target.checked)}
                  />
                  <label className="form-check-label">
                    Use heated tube
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={use12V}
                    onChange={(e) => setUse12V(e.target.checked)}
                  />
                  <label className="form-check-label">
                    Use 12V adapter (more efficient)
                  </label>
                </div>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label fw-semibold">
                Minimum Runtime Required
              </label>
              <select
                className="form-select"
                value={minimumHours}
                onChange={(e) => setMinimumHours(parseInt(e.target.value))}
              >
              <option value={4}>4 hours (short nap)</option>
              <option value={6}>6 hours (short night)</option>
              <option value={8}>8 hours (full night)</option>
              <option value={10}>10 hours (extended sleep)</option>
              <option value={16}>16 hours (camping)</option>
              <option value={24}>24 hours (emergency backup)</option>
            </select>
          </div>

            {currentWattage && (
              <div className="alert alert-info mt-3 mb-3">
                <h5 className="alert-heading">Current Configuration</h5>
                <p className="mb-0">
                  <strong>Power consumption:</strong> {currentWattage}W
                  {selectedModel && (
                    <>
                      <br />
                      <strong>Options:</strong> {
                        [
                          use12V && "12V adapter",
                          useHumidifier && "Humidifier", 
                          useHeatedTube && "Heated tube"
                        ].filter(Boolean).join(", ") || "None"
                      }
                    </>
                  )}
                  <br />
                  <strong>Minimum runtime:</strong> {minimumHours} hours
                </p>
              </div>
            )}

            <button
              onClick={handleCalculate}
              disabled={!currentWattage}
              className="btn btn-primary w-100 py-2"
            >
              Calculate Compatible Batteries
            </button>
          </div>

          {/* Results */}
          {showResults && (
            <div className="col-lg-6">
              <h2 className="h4 mb-3">
                Compatible Batteries 
                <span className="badge bg-success ms-2">
                  {results.filter(r => r.isRecommended).length} recommended
                </span>
              </h2>
              
              <div className="overflow-auto" style={{maxHeight: '500px'}}>
                {results.map((result) => (
                  <div
                    key={result.battery.id}
                    className={`card mb-3 ${
                      result.isRecommended
                        ? 'border-success'
                        : 'border-warning'
                    }`}
                  >
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="card-title h6 mb-0">
                          {result.battery.name}
                        </h5>
                        <span className={`badge ${
                          result.isRecommended
                            ? 'bg-success'
                            : 'bg-warning text-dark'
                        }`}>
                          {result.runtimeDisplay}
                        </span>
                      </div>
                      
                      <div className="small text-muted mb-2">
                        <div>Capacity: {result.battery.capacityWh}Wh</div>
                        <div>Weight: {result.battery.weight}lbs</div>
                        {result.battery.price && (
                          <div>Price: ${result.battery.price}</div>
                        )}
                      </div>
                      
                      <a
                        href={result.battery.amazonLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-primary btn-sm"
                      >
                        View on Amazon
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Printable Report */}
        {showResults && currentWattage && (
          <PrintableReport
            results={results}
            input={{
              cpapModel: selectedModel,
              customWattage: customWattage ? parseFloat(customWattage) : undefined,
              useHumidifier,
              useHeatedTube,
              use12V,
              minimumHours
            }}
            currentWattage={currentWattage}
          />
        )}
      </div>
    </div>
  );
};

export default CPAPCalculator;