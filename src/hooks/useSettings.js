import { useState, useEffect } from 'react';
import { getStatusesByBookingType } from '../services/statusService';
import { getLocationsByBookingType } from '../services/locationService';
import { getAllRegions } from '../services/regionService';

// Hook for status management
export const useStatusManagement = (initialType = 'Flight') => {
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState('');
  const [statusData, setStatusData] = useState({
    Flight: [],
    Hotel: [],
    Visa: [],
    Travel: [],
  });
  const [editIndex, setEditIndex] = useState(null);
  
  const typeId = {
    Flight: '2',
    Hotel: '3',
    Travel: '4',
    Visa: '5',
  };

  const fetchStatuses = async () => {
    setLoading(true);
    try {
      const response = await getStatusesByBookingType(typeId[type]);
      if (response.success && response.data) {
        const statusDescriptions = response.data.map(
          (item) => ({id: item.Id, statusDesc: item.Stat_Desc || item.Stat_SDesc || item})
        );
        setStatusData((prevData) => ({
          ...prevData,
          [type]: statusDescriptions,
        }));
      }
    } catch (error) {
      console.error('Error fetching statuses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeId[type]) {
      fetchStatuses();
    }
  }, [type]);

  return {
    loading,
    type,
    setType,
    status,
    setStatus,
    statusData,
    editIndex,
    setEditIndex,
    fetchStatuses,
    typeId
  };
};

// Hook for location management
export const useLocationManagement = () => {
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState('Hotel');
  const [tripType, setTripType] = useState('Domestic');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [editLocationIndex, setEditLocationIndex] = useState(null);
  const [data, setData] = useState({
    Hotel: {
      Domestic: { Cities: [] },
      International: { Countries: {} },
    },
    Visa: { Countries: [] },
    Travel: {
      Domestic: { Cities: [] },
      International: { Countries: [] },
    },
  });

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const locationData = {
        category: category,
        tripType: tripType
      };
      const response = await getLocationsByBookingType(locationData);
      if (response.success && response.data) {
        // Update data state based on category and tripType
        // (Logic from your original fetchLocations function)
        // ...
        if (category === "Visa") {
          setData((prevData) => ({
            ...prevData,
            Visa: {
              ...prevData.Visa,
              Countries: response.data.map(item => ({ id: item.Id, country: item.country })),
            },
          }));
        } else if (tripType === "Domestic") {
          setData((prevData) => ({
            ...prevData,
            [category]: {
              ...prevData[category],
              Domestic: {
                Cities: response.data.map(item => ({ id: item.Id, city: item.city })),
              },
            },
          }));
        } else if (category === "Travel" && tripType === "International") {
          setData((prevData) => ({
            ...prevData,
            Travel: {
              ...prevData.Travel,
              International: {
                Countries: response.data.map(item => ({ id: item.Id, country: item.country })),
              },
            },
          }));
        } else if (category === "Hotel" && tripType === "International") {
          setData((prevData) => {
            const updatedCities = {};
            response.data.forEach((item) => {
              if (updatedCities[item.country]) {
                updatedCities[item.country].push({ id: item.Id, city: item.city });
              } else {
                updatedCities[item.country] = [{ id: item.Id, city: item.city }];
              }
            });
            return {
              ...prevData,
              [category]: {
                ...prevData[category],
                International: {
                  Countries: updatedCities
                },
              },
            };
          });
        }
      }
    } catch (error) {
      console.error(`Error fetching locations`, error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (category || tripType) {
      fetchLocations();
    }
  }, [category, tripType]);

  return {
    loading,
    category,
    setCategory,
    tripType,
    setTripType,
    city,
    setCity,
    country,
    setCountry,
    data,
    editLocationIndex,
    setEditLocationIndex,
    fetchLocations
  };
};

// Hook for region management
export const useRegionManagement = () => {
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState('');
  const [editRegionId, setEditRegionId] = useState(null);
  const [allRegions, setAllRegions] = useState([]);

  const fetchRegions = async () => {
    setLoading(true);
    try {
      const response = await getAllRegions();
      if (response.success && response.data) {
        setAllRegions(
          response.data.map((item) => ({ id: item.Id, region: item.Region_Name }))
        );
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

  return {
    loading,
    region,
    setRegion,
    editRegionId,
    setEditRegionId,
    allRegions,
    fetchRegions
  };
};