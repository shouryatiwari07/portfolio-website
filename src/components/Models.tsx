"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useScroll } from "@react-three/drei";

const DRACO_PATH = "/draco/";

interface GLTFData {
  nodes: Record<string, THREE.Mesh>;
  materials: Record<string, THREE.Material>;
}

export function DaliModel(props: React.JSX.IntrinsicElements["group"]) {
  const { nodes, materials } = useGLTF(
    "/models/dalithe_persistence_of_memory.glb",
    DRACO_PATH
  ) as unknown as GLTFData;

  return (
    <group {...props} dispose={null}>
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Extract2_04_-_Default_0"].geometry}
        material={materials["04_-_Default"]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Cylinder006_Ceramic_0.geometry}
        material={materials.Ceramic}
        position={[0.541, 0, 2.543]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Box001_05_-_Default_0"].geometry}
        material={materials["05_-_Default"]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Line005_02_-_Default_0"].geometry}
        material={materials["02_-_Default"]}
        position={[0, 0.005, 0]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Cylinder003_01_-_Default_0"].geometry}
        material={materials["01_-_Default"]}
        position={[-0.584, 0.659, -1.595]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Sphere003_03_-_Default_0"].geometry}
        material={materials["03_-_Default"]}
        position={[-0.901, 0.331, -1.311]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes["Line004_16_-_Matte_Plastic_0"].geometry}
        material={materials["16_-_Matte_Plastic"]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={0.021}
      />
      <mesh
        castShadow
        receiveShadow
        geometry={nodes.Cylinder007_Ceramic1_0.geometry}
        material={materials.Ceramic1}
        position={[0.541, 0, 2.543]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={0.022}
      />
    </group>
  );
}

export function WandererModel(props: React.JSX.IntrinsicElements["group"]) {
  const { nodes, materials } = useGLTF(
    "/models/wanderer_above_the_sea_of_fog.glb",
    DRACO_PATH
  ) as unknown as GLTFData;

  return (
    <group {...props} dispose={null}>
      <group rotation={[-Math.PI / 2, 0, 0]} scale={0.676}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <group
            position={[-11.413, 3.033, 16.793]}
            rotation={[0.082, -0.72, 0.054]}
            scale={53.755}
          >
            <mesh
              geometry={nodes.Object_14.geometry}
              material={
                materials[
                  "media_image_Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog"
                ]
              }
              scale={0.05}
            />
          </group>
          <mesh
            geometry={nodes.Object_4.geometry}
            material={materials.brush_Ink}
            position={[-1.085, -5.504, -1.053]}
            scale={15.005}
          />
          <mesh
            geometry={nodes.Object_6.geometry}
            material={materials.brush_Ink}
            position={[-67.987, 12.094, 0.873]}
            scale={301.917}
          />
          <mesh
            geometry={nodes.Object_8.geometry}
            material={materials.brush_Ink}
            position={[-76.965, 320.305, 42.352]}
            scale={436.942}
          />
          <mesh
            geometry={nodes.Object_10.geometry}
            material={materials.brush_ThickPaint}
            position={[-22.074, -11.378, 36.479]}
            scale={159.654}
          />
          <mesh
            geometry={nodes.Object_12.geometry}
            material={materials.brush_Marker}
            position={[-2.158, -3.686, -0.914]}
            scale={0.259}
          />
        </group>
      </group>
    </group>
  );
}

export function WindowModel(props: React.JSX.IntrinsicElements["group"]) {
  const handleRef = useRef<THREE.Mesh>(null);
  const windowRef = useRef<THREE.Group>(null);
  const { nodes, materials } = useGLTF(
    "/models/window.glb",
    DRACO_PATH
  ) as unknown as GLTFData;
  const scroll = useScroll();

  useFrame(() => {
    const handleRange = scroll.range(0.4, 0.1);
    const casementRange = scroll.range(0.5, 0.1);
    if (handleRef.current) {
      handleRef.current.rotation.y = -0.5 * Math.PI * handleRange;
    }
    if (windowRef.current) {
      windowRef.current.rotation.z = 0.5 * Math.PI * casementRange;
    }
  });

  return (
    <group {...props} dispose={null}>
      <group rotation={[0, Math.PI, Math.PI]}>
        <mesh
          castShadow
          receiveShadow
          geometry={nodes["#WIN0003_Frame_#WIN0003_Textures_0"].geometry}
          material={materials.WIN0003_Textures}
        />
        <group position={[0.441, -0.039, 0.082]} ref={windowRef}>
          <mesh
            castShadow
            receiveShadow
            geometry={nodes["#WIN0003_Window_#WIN0003_Textures_0"].geometry}
            material={materials.WIN0003_Textures}
          />
          <mesh
            ref={handleRef}
            castShadow
            receiveShadow
            geometry={nodes["#WIN0003_Handle_#WIN0003_Textures_0"].geometry}
            material={materials.WIN0003_Textures}
            position={[-0.84, -0.018, 0.55]}
          />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload("/models/dalithe_persistence_of_memory.glb", DRACO_PATH);
useGLTF.preload("/models/wanderer_above_the_sea_of_fog.glb", DRACO_PATH);
useGLTF.preload("/models/window.glb", DRACO_PATH);

const MODELS_TO_WARM = [WindowModel, DaliModel, WandererModel];

export function PrewarmModels() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {MODELS_TO_WARM.map((ModelComponent, index) => (
        <ModelComponent key={index} visible={visible} />
      ))}
    </>
  );
}
