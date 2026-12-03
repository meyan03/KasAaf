export async function hasVideoInput(mediaDevices?: Pick<MediaDevices, 'enumerateDevices'>) {
  if (!mediaDevices?.enumerateDevices) return false;
  return (await mediaDevices.enumerateDevices()).some(device => device.kind === 'videoinput');
}
export function identityInputsReady(consent: boolean, front: boolean, needsBack: boolean, back: boolean, faceSource: 'camera' | 'phone-demo' | null, busy: boolean) {
  return consent && front && (!needsBack || back) && !!faceSource && !busy;
}
