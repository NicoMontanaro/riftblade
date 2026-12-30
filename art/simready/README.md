NVIDIA SimReady storage_crate_plasticBlack_a01 conversion:
1. Download the source mesh from the dataset at the revision named in the deployed attribution, and the corresponding albedo, normal texture and license.
2. Extract USD mesh points, polygon counts, face indices, and indexed face-varying UVs using usd-core (pxr). Save to `mesh.json` as {points,counts,idx,uv,uvi}. Resize the albedo/normal maps to 512px and save as crate_alb.jpg and crate_nor.jpg.
3. From the repository root: SIMREADY_WORK=<input directory> blender -b -t 2 -P art/simready/export_crate.py
4. Keep the deployed attribution and license with the GLB. The runtime uses independent approximate collision.
