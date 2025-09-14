import React from 'react';
import type { CalculationResult, CalculationInput } from '../types';
import { getRecommendationLevel } from '../utils/calculations';

interface PrintableReportProps {
  results: CalculationResult[];
  input: CalculationInput;
  currentWattage: number;
}

const PrintableReport: React.FC<PrintableReportProps> = ({ results, input, currentWattage }) => {
  const handlePrint = () => {
    window.print();
  };

  const recommendedBatteries = results.filter(r => r.isRecommended);
  const today = new Date().toLocaleDateString();

  return (
    <div className="mt-8 border-t pt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          Battery Compatibility Report
        </h2>
        <button
          onClick={handlePrint}
          className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors print:hidden"
        >
          🖨️ Print Report
        </button>
      </div>

      {/* Report Content */}
      <div className="printable-report bg-white p-6 rounded-lg shadow-sm">
        <div className="text-center mb-6 print:mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            CPAP Battery Compatibility Report
          </h1>
          <p className="text-gray-600">Generated on {today}</p>
        </div>

        {/* Summary */}
        <div className="bg-blue-50 p-4 rounded-md mb-6 print:bg-gray-50">
          <h3 className="font-semibold text-blue-900 mb-2 print:text-gray-900">
            Configuration Summary
          </h3>
          <div className="text-sm text-blue-800 print:text-gray-800 space-y-1">
            {input.cpapModel ? (
              <>
                <p><strong>CPAP Model:</strong> {input.cpapModel.brand} {input.cpapModel.name}</p>
                <p><strong>Humidifier:</strong> {input.useHumidifier ? 'Enabled' : 'Disabled'}</p>
              </>
            ) : (
              <p><strong>Custom Configuration</strong></p>
            )}
            <p><strong>Power Consumption:</strong> {currentWattage}W</p>
            <p><strong>Minimum Runtime Required:</strong> {input.minimumHours} hours</p>
          </div>
        </div>

        {/* Recommended Batteries */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recommended Batteries ({recommendedBatteries.length} found)
          </h3>
          
          {recommendedBatteries.length === 0 ? (
            <p className="text-gray-600">
              No batteries meet your minimum runtime requirement. Consider reducing your requirements or using a lower power setting.
            </p>
          ) : (
            <div className="space-y-4">
              {recommendedBatteries.map((result, index) => {
                const recommendationLevel = getRecommendationLevel(result.runtimeHours, input.minimumHours);
                
                return (
                  <div key={result.battery.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          #{index + 1}: {result.battery.name}
                        </h4>
                        <p className="text-sm text-gray-600">{result.battery.brand}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-semibold text-green-600">
                          {result.runtimeDisplay}
                        </span>
                        <p className="text-xs text-gray-500 capitalize">
                          {recommendationLevel}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <p><strong>Capacity:</strong> {result.battery.capacityWh}Wh</p>
                        <p><strong>Efficiency:</strong> {(result.battery.efficiency * 100).toFixed(0)}%</p>
                      </div>
                      <div>
                        <p><strong>Weight:</strong> {result.battery.weight}lbs</p>
                        {result.battery.price && (
                          <p><strong>Price:</strong> ${result.battery.price}</p>
                        )}
                      </div>
                    </div>
                    
                    {result.battery.dimensions && (
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Dimensions:</strong> {result.battery.dimensions}
                      </p>
                    )}
                    
                    <div className="text-sm">
                      <p className="text-gray-600 print:text-black">
                        <strong>Amazon Link:</strong> <a 
                          href={result.battery.amazonLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          {result.battery.amazonLink}
                        </a>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* All Results Table */}
        {results.length > recommendedBatteries.length && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              All Battery Options
            </h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-3 py-2 text-left">Battery</th>
                    <th className="border border-gray-200 px-3 py-2 text-right">Runtime</th>
                    <th className="border border-gray-200 px-3 py-2 text-right">Capacity</th>
                    <th className="border border-gray-200 px-3 py-2 text-right">Weight</th>
                    <th className="border border-gray-200 px-3 py-2 text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result) => (
                    <tr key={result.battery.id} className={result.isRecommended ? 'bg-green-50' : ''}>
                      <td className="border border-gray-200 px-3 py-2">
                        <div>
                          <div className="font-medium">{result.battery.name}</div>
                          <div className="text-gray-500">{result.battery.brand}</div>
                        </div>
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-right">
                        <span className={result.isRecommended ? 'text-green-600 font-medium' : 'text-red-600'}>
                          {result.runtimeDisplay}
                        </span>
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-right">
                        {result.battery.capacityWh}Wh
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-right">
                        {result.battery.weight}lbs
                      </td>
                      <td className="border border-gray-200 px-3 py-2 text-right">
                        {result.battery.price ? `$${result.battery.price}` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-gray-200 text-xs text-gray-500">
          <p>
            <strong>Disclaimer:</strong> Runtime calculations are estimates based on manufacturer specifications. 
            Actual runtime may vary based on usage patterns, temperature, battery age, and other factors. 
            Prices and availability are subject to change.
          </p>
          <p className="mt-2">
            Generated by CPAP Battery Calculator - github.com/thefern2/cpap-juice
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrintableReport;
