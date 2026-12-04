import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';

interface GlbModelSpec {
  url: string;
  /** Euler rotation [rx, ry, rz] in radians to orient the camera lens toward -Z */
  rotation: [number, number, number];
}

const MODEL_MAP: Record<string, GlbModelSpec> = {
  'SR-5000N': { url: '/models/SR-5000N.glb', rotation: [0, Math.PI, 0] },
  'SR-5000WN': { url: '/models/SR-5000W.glb', rotation: [0, Math.PI, 0] },
  'SR-5000XN': { url: '/models/SR-5000XN.glb', rotation: [0, Math.PI, 0] },
  'SR-2000N': { url: '/models/SR-2000N.glb', rotation: [0, -Math.PI / 2, 0] },
  'SR-2000WN': { url: '/models/SR-2000N.glb', rotation: [0, -Math.PI / 2, 0] },
  'SR-X300N': { url: '/models/SR-X300N.glb', rotation: [Math.PI / 2, 0, Math.PI / 2] },
  'SR-X300WN': { url: '/models/SR-X300N.glb', rotation: [Math.PI / 2, 0, Math.PI / 2] },
  'SR-X100N': { url: '/models/SR-X100N.glb', rotation: [-Math.PI / 2, 0, Math.PI] },
  'SR-X100WN': { url: '/models/SR-X100N.glb', rotation: [-Math.PI / 2, 0, Math.PI] }
};

export function getScannerGlbSpec(scannerModel?: string): GlbModelSpec | null {
  if (!scannerModel) return null;
  const key = scannerModel.trim().toUpperCase();
  return MODEL_MAP[key] || null;
}

interface ScannerGlbInnerProps {
  spec: GlbModelSpec;
  isSelected: boolean;
}

const ScannerGlbInner: React.FC<ScannerGlbInnerProps> = ({ spec, isSelected }) => {
  const { scene } = useGLTF(spec.url);

  // Clone scene, apply industrial metallic shading + crease edges, convert mm -> m,
  // rotate so lens faces -Z, center X/Y, and align lens face to Z = 0
  const { clonedScene, boxCenter, boxSize } = useMemo(() => {
    const clone = scene.clone(true);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0.4338795, 0.4338795, 0.4338795),
      metalness: 0.4,
      roughness: 0.45,
      side: THREE.DoubleSide
    });

    const edgeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#0f172a'),
      transparent: true,
      opacity: 0.55
    });

    const meshes: THREE.Mesh[] = [];
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        meshes.push(obj as THREE.Mesh);
      }
    });

    for (const mesh of meshes) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Apply the SR-2000N industrial finish uniformly to all untextured CAD meshes
      const origMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      const std = origMat as THREE.MeshStandardMaterial | undefined;
      const hasTexture = Boolean(std && std.map);
      if (!hasTexture) {
        mesh.material = bodyMat;
      }

      // Add subtle mechanical crease lines so chamfers, mounting bosses & ports read clearly
      if (mesh.geometry) {
        const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 28);
        const edgesLine = new THREE.LineSegments(edgesGeo, edgeMat);
        mesh.add(edgesLine);
      }
    }

    // Wrap in a group with scale & rotation to measure aligned bounds in meters
    const wrapper = new THREE.Group();
    const inner = new THREE.Group();
    inner.add(clone);
    inner.scale.set(0.001, 0.001, 0.001);
    wrapper.add(inner);
    wrapper.rotation.set(spec.rotation[0], spec.rotation[1], spec.rotation[2]);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    // Shift so X/Y are centered at 0 and the front lens face (min.z) sits at Z = 0
    wrapper.position.set(-center.x, -center.y, -box.min.z);
    wrapper.updateMatrixWorld(true);

    return {
      clonedScene: wrapper,
      boxCenter: new THREE.Vector3(0, 0, size.z / 2),
      boxSize: size
    };
  }, [scene, spec.rotation]);

  return (
    <group>
      <primitive object={clonedScene} />
      {isSelected && (
        <lineSegments position={[boxCenter.x, boxCenter.y, boxCenter.z]}>
          <edgesGeometry args={[new THREE.BoxGeometry(boxSize.x + 0.01, boxSize.y + 0.01, boxSize.z + 0.01)]} />
          <lineBasicMaterial color="#00f0ff" linewidth={2} />
        </lineSegments>
      )}
    </group>
  );
};

class ModelErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface ScannerModelMeshProps {
  scannerModel?: string;
  isSelected: boolean;
  fallback: React.ReactNode;
}

export const ScannerModelMesh: React.FC<ScannerModelMeshProps> = ({
  scannerModel,
  isSelected,
  fallback
}) => {
  const spec = getScannerGlbSpec(scannerModel);
  if (!spec) return <>{fallback}</>;

  return (
    <ModelErrorBoundary fallback={fallback}>
      <React.Suspense fallback={fallback}>
        <ScannerGlbInner spec={spec} isSelected={isSelected} />
      </React.Suspense>
    </ModelErrorBoundary>
  );
};
