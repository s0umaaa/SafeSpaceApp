declare global {
  interface Window {
    google: {
      maps: {
        Map: any;
        Marker: any;
        Size: any;
        Point: any;
        SymbolPath: {
          CIRCLE: number;
        };
      };
    };
  }
}

export {};