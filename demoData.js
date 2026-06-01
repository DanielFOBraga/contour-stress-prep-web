/**
 * CONTOURSTRESS WEB - HIGH-FIDELITY DEMO DATA GENERATOR
 * This file dynamically generates realistic point clouds and FEM nodes
 * representing a standard Contour Method experimental specimen.
 */

class DemoDataGenerator {
    constructor() {
        // Dimensions of the standard specimen (in mm)
        this.width = 105.0;   // X-dimension
        this.thickness = 32.0; // Y-dimension
        this.baseZ = 5.2;     // Nominal Z height
    }

    /**
     * Generates a realistic surface relaxation profile for the cut face.
     * Contour method cuts typically show a double-bend (sine-wave-like) 
     * deflection from residual stress relaxation.
     */
    evaluateSpecimenProfile(x, y) {
        // High-fidelity profile equation: a central peak combined with a minor wave
        const mainWavelength = Math.sin((Math.PI * x) / this.width);
        const thicknessProfile = Math.cos((Math.PI * (y - this.thickness/2)) / this.thickness);
        
        // Double-bend contour deformation in Z (amplitude around 0.025 mm)
        const primaryDeformation = 0.022 * mainWavelength * thicknessProfile;
        const secondaryUndulation = 0.003 * Math.sin((3 * Math.PI * x) / this.width) * Math.cos((2 * Math.PI * y) / this.thickness);
        
        return primaryDeformation + secondaryUndulation;
    }

    /**
     * Generates Side A raw point cloud.
     * Side A features coordinate scanning with standard experimental noise.
     */
    generateSideA(numPoints = 1200) {
        let lines = [];
        // Fixed seed-like random generator for consistency
        let seed = 42;
        function random() {
            let x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        }

        for (let i = 0; i < numPoints; i++) {
            // Distribute points on the specimen surface
            const x = random() * this.width;
            const y = random() * this.thickness;
            
            // Physical deformation profile + minor scanner noise
            const noise = (random() - 0.5) * 0.0015;
            const z = this.baseZ + this.evaluateSpecimenProfile(x, y) + noise;
            
            // Format: X, Y, Z
            lines.push(`${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(4)}`);
        }
        return lines.join("\n");
    }

    /**
     * Generates Side B raw point cloud.
     * Side B is the opposing face, meaning it has matching physical deformation 
     * but different scanner coordinates and distinct experimental noise.
     */
    generateSideB(numPoints = 1250) {
        let lines = [];
        let seed = 1337;
        function random() {
            let x = Math.sin(seed++) * 10000;
            return x - Math.floor(x);
        }

        for (let i = 0; i < numPoints; i++) {
            const x = random() * this.width;
            
            // Side B is scanned from the opposing perspective
            const y = random() * this.thickness;
            
            // Opposing deformation profile (measured mirror reflection) + scanner noise
            const noise = (random() - 0.5) * 0.0018;
            
            // In a real cut, both sides deform outwards. Side B scanner base can have a slightly different nominal Z offset.
            const offsetZ = 4.85; 
            const z = offsetZ + this.evaluateSpecimenProfile(x, y) + noise;
            
            lines.push(`${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(4)}`);
        }
        return lines.join("\n");
    }

    /**
     * Generates a typical Abaqus FEM nodes file (*.inp format).
     * Structure:
     * *Node
     * NodeID, CoordX, CoordY (usually 0 for cut plane), CoordZ (thickness coordinate)
     */
    generateFemNodes(numNodes = 1500) {
        let lines = ["*Node"];
        let id = 1;
        
        // Arrange nodes on a structured grid representing the cut surface
        const cols = 50;
        const rows = 30;
        
        const dx = this.width / (cols - 1);
        const dy = this.thickness / (rows - 1);
        
        for (let r = 0; r < rows; r++) {
            const zCoord = r * dy; // Abaqus Z axis is thickness
            for (let c = 0; c < cols; c++) {
                const xCoord = c * dx; // Abaqus X axis is width
                const yCoord = 0.0;    // Abaqus Y axis is normal to cut surface (0.0)
                
                lines.push(`\t${id},\t${xCoord.toFixed(3)},\t${yCoord.toFixed(3)},\t${zCoord.toFixed(3)}`);
                id++;
            }
        }
        
        // Add some random filler nodes that are NOT on the surface (3D interior nodes)
        // to test the surface node set filtering capability
        for (let i = 0; i < 500; i++) {
            const x = Math.random() * this.width;
            const y = -10.0 - Math.random() * 20.0; // Interior deep nodes (Y != 0)
            const z = Math.random() * this.thickness;
            lines.push(`\t${id},\t${x.toFixed(3)},\t${y.toFixed(3)},\t${z.toFixed(3)}`);
            id++;
        }
        
        return lines.join("\n");
    }

    /**
     * Generates surface nodes set IDs list, matching the grid nodes on the Y=0 plane.
     */
    generateFemSurfaceNodeSet(numSurfaceNodes = 1500) {
        let ids = [];
        // Surface nodes are the first 1500 nodes (ID 1 to 1500)
        for (let i = 1; i <= numSurfaceNodes; i++) {
            ids.push(i);
        }
        
        // Format as Abaqus set file: comma-separated list, max 10 per line
        let lines = ["*Nset, nset=SurfaceNodes"];
        let currentLine = [];
        
        for (let i = 0; i < ids.length; i++) {
            currentLine.push(ids[i]);
            if (currentLine.length === 10 || i === ids.length - 1) {
                lines.push(currentLine.join(", "));
                currentLine = [];
            }
        }
        
        return lines.join("\n");
    }
}

// Global Demo Data Generator singleton
const demoDataGenerator = new DemoDataGenerator();
