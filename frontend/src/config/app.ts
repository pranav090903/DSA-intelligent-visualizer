export const appConfig = {
  appName: import.meta.env.VITE_APP_NAME ?? "CodeStruct(DSA Visualizer)",
  assistantName: import.meta.env.VITE_ASSISTANT_NAME ?? "CodeStruct DSA Assistant",
  predictorApiUrl: import.meta.env.VITE_PREDICTOR_API_URL ?? "http://127.0.0.1:8000/predict",
}
