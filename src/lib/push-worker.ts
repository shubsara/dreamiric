/** Address of the notification worker in public/. It only shows reminders; it caches nothing. */
export const PUSH_WORKER_URL = "/service-worker.js";

const ACTIVATION_TIMEOUT_MS = 10_000;

/** The notification worker's registration if this browser already has one; never registers. */
export async function getPushRegistration(): Promise<
  ServiceWorkerRegistration | undefined
> {
  return navigator.serviceWorker.getRegistration("/");
}

/**
 * Registers the notification worker when needed and waits until it is running.
 * Call it from the reminder button only, so nothing is registered until someone asks for reminders.
 */
export async function ensurePushRegistration(): Promise<ServiceWorkerRegistration> {
  const registration = await navigator.serviceWorker.register(PUSH_WORKER_URL, {
    scope: "/",
  });
  if (registration.active) return registration;

  const worker = registration.installing ?? registration.waiting;
  if (!worker)
    throw new Error(
      "Reminders couldn't start in this browser. Please try again.",
    );

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(
      () =>
        reject(
          new Error("Reminders took too long to start. Please try again."),
        ),
      ACTIVATION_TIMEOUT_MS,
    );
    const check = () => {
      if (worker.state === "activated") {
        clearTimeout(timer);
        resolve();
      } else if (worker.state === "redundant") {
        clearTimeout(timer);
        reject(
          new Error(
            "Reminders couldn't start in this browser. Please try again.",
          ),
        );
      }
    };
    worker.addEventListener("statechange", check);
    check();
  });
  return registration;
}
