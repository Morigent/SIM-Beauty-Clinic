import type * as Location from "expo-location";
import { useEffect, useState } from "react";
import {
  loadCatalog,
  loadLandingContent,
  loadPrimaryClinic,
} from "../../../utils/api/catalogApi";
import type {
  Clinic,
  Doctor,
  LandingService,
  LandingTestimonial,
  NearestClinic,
} from "../../../utils/api/types";
import { openClinicInMaps, requestClinicDistance } from "../../../utils/device";
import { notify } from "../../../utils/notify";

export function useWebHomeData(onDoctorsLoaded: (count: number) => void) {
  const [services, setServices] = useState<LandingService[]>([]);
  const [testimonials, setTestimonials] = useState<LandingTestimonial[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [nearestClinic, setNearestClinic] = useState<NearestClinic | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadLandingContent(), loadCatalog(), loadPrimaryClinic()])
      .then(([content, catalog, primaryClinic]) => {
        if (cancelled) return;
        setServices(content.services);
        setTestimonials(content.testimonials);
        setDoctors(catalog.doctors);
        setClinic(primaryClinic);
        onDoctorsLoaded(catalog.doctors.length);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setDataError(
          err instanceof Error
            ? err.message
            : "Failed to load clinic data from Supabase.",
        );
      })
      .finally(() => {
        if (!cancelled) setDataLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, onDoctorsLoaded]);

  const handleCheckClinicLocation = async () => {
    if (locating) return;
    setLocating(true);
    setLocationError(null);
    const result = await requestClinicDistance();
    setLocating(false);
    if (!result.ok) {
      setLocationError(result.error);
      return;
    }
    setLocation(result.location);
    if (result.clinic) setNearestClinic(result.clinic);
  };

  const handleOpenClinicMaps = async () => {
    const target = nearestClinic ?? clinic;
    if (!target) {
      notify("Clinic location is still loading.");
      return;
    }
    const err = await openClinicInMaps(target);
    if (err) notify(err);
  };

  return {
    services,
    testimonials,
    doctors,
    clinic,
    dataLoading,
    dataError,
    location,
    nearestClinic,
    locating,
    locationError,
    retryLandingData: () => {
      setDataLoading(true);
      setDataError(null);
      setReloadKey((n) => n + 1);
    },
    handleCheckClinicLocation,
    handleOpenClinicMaps,
  };
}
