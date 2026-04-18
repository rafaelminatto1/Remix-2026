declare global {
  namespace google.maps.places {
    interface PlaceResult {
      [key: string]: any;
    }
    class Autocomplete {
      constructor(el: any, options?: any);
      addListener(ev: string, cb: any): any;
      getPlace(): any;
    }
  }
  namespace google.maps {
    namespace event {
      function removeListener(l: any): void;
    }
  }
}

/**
 * FisioFlow — Google Maps / Places API
 *
 * Autocomplete de endereço no cadastro de pacientes.
 * Mapa da clínica na tela de Settings.
 *
 * Custo: GRATUITO até 10.000 requisições/mês (sufficient para clínica pequena).
 *
 * Pré-requisitos:
 *   1. Habilitar APIs no Google Cloud Console:
 *      - Maps JavaScript API
 *      - Places API (New)
 *   2. Criar chave de API restrita ao domínio
 *   3. Adicionar no .env.local: VITE_GOOGLE_MAPS_API_KEY=...
 */

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

// ─── Carregamento do script ───────────────────────────────────────────────────

let loadPromise: Promise<void> | null = null;

export function loadGoogleMaps(): Promise<void> {
  if (!API_KEY) {
    return Promise.reject(new Error("VITE_GOOGLE_MAPS_API_KEY não configurada"));
  }

  if ((window as any).google?.maps) return Promise.resolve();

  if (loadPromise) return loadPromise;

  loadPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&libraries=places&language=pt-BR&region=BR`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Falha ao carregar Google Maps"));
    document.head.appendChild(script);
  });

  return loadPromise;
}

export const mapsAvailable = !!API_KEY;

// ─── Tipos de endereço ───────────────────────────────────────────────────────

export interface ParsedAddress {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  lat?: number;
  lng?: number;
}

// ─── Parser de componentes de endereço ──────────────────────────────────────

export function parsePlaceResult(place: google.maps.places.PlaceResult): Partial<ParsedAddress> {
  const components = place.address_components ?? [];

  const get = (type: string, short = false): string => {
    const c = components.find((c) => c.types.includes(type));
    return c ? (short ? c.short_name : c.long_name) : "";
  };

  // Rua: route ou sublocality_level_1 como fallback
  const street = get("route") || get("sublocality_level_1");

  // CEP brasileiro: formato XXXXX-XXX
  const rawCep = get("postal_code");
  const zipCode = rawCep ? rawCep.replace(/(\d{5})(\d{3})/, "$1-$2") : "";

  return {
    street,
    number: get("street_number"),
    neighborhood: get("sublocality_level_1") || get("neighborhood"),
    city: get("administrative_area_level_2") || get("locality"),
    state: get("administrative_area_level_1", true),
    zipCode,
    country: get("country", true),
    lat: place.geometry?.location?.lat(),
    lng: place.geometry?.location?.lng(),
  };
}

// ─── Inicializa autocomplete em um input ─────────────────────────────────────

/**
 * Cria um Google Places Autocomplete em um elemento input.
 *
 * @param inputEl - Elemento input HTML
 * @param onSelect - Callback com o endereço parseado
 * @returns Função de cleanup para remover os listeners
 */
export async function initAddressAutocomplete(
  inputEl: HTMLInputElement,
  onSelect: (address: Partial<ParsedAddress>) => void
): Promise<() => void> {
  await loadGoogleMaps();

  const autocomplete = new google.maps.places.Autocomplete(inputEl, {
    componentRestrictions: { country: "br" },
    fields: ["address_components", "geometry", "formatted_address"],
    types: ["address"],
  });

  const listener = autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();
    if (place.address_components) {
      onSelect(parsePlaceResult(place));
    }
  });

  return () => {
    google.maps.event.removeListener(listener);
  };
}

// ─── Mapa estático (para Settings) ───────────────────────────────────────────

/**
 * Gera URL de mapa estático para exibir localização da clínica.
 * Sem JavaScript — apenas uma imagem <img>.
 */
export function staticMapUrl(params: {
  lat: number;
  lng: number;
  zoom?: number;
  width?: number;
  height?: number;
}): string {
  if (!API_KEY) return "";
  const { lat, lng, zoom = 15, width = 600, height = 300 } = params;
  return [
    `https://maps.googleapis.com/maps/api/staticmap`,
    `?center=${lat},${lng}`,
    `&zoom=${zoom}`,
    `&size=${width}x${height}`,
    `&markers=color:red%7C${lat},${lng}`,
    `&scale=2`,
    `&language=pt-BR`,
    `&key=${API_KEY}`,
  ].join("");
}
