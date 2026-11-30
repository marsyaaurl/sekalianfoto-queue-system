import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
    MAX_GEOFENCE_RADIUS_METERS,
    MIN_GEOFENCE_RADIUS_METERS,
    getBoothGeofenceResponse,
} from "@/lib/geofence";

const updateBoothSchema = z.object({
    name: z.string().trim().min(5, "Booth name must be at least 5 characters.").optional(),
    branch: z.string().trim().min(5, "Branch name must be at least 5 characters.").optional(),
    latitude: z.number().finite().min(-90).max(90).nullable().optional(),
    longitude: z.number().finite().min(-180).max(180).nullable().optional(),
    radius_meters: z.number()
        .int()
        .min(MIN_GEOFENCE_RADIUS_METERS)
        .max(MAX_GEOFENCE_RADIUS_METERS)
        .optional(),
}).refine(
    (booth) => Object.values(booth).some((value) => value !== undefined),
    "At least one booth field must be provided.",
);

// Public display data used by the QR-code queue registration page.
export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const booth = await prisma.booth.findUnique({
            where: { id },
            select: {
                name: true,
                branch: true,
            },
        });

        if (!booth) {
            return NextResponse.json(
                {
                    error: {
                        code: "NOT_FOUND",
                        message: "Booth not found.",
                    },
                },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Booth data successfully retrieved.",
                data: booth,
            },
            { status: 200 }
        );
    } catch (err) {
        console.error("Unexpected error on getting booth data.", err);
        return NextResponse.json(
            {
                error: {
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Internal server error.",
                },
            },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession();

        if (!session) {
            return NextResponse.json(
                {
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Admin access required."
                    }
                },
                { status: 401 }
            )
        }

        const { id } = await params;

        const booth = await prisma.booth.findUnique({
            where: {
                id: id,
            }
        })

        if (!booth) {
            return NextResponse.json(
                { message: "Booth not found." },
                { status: 404 }
            )
        }

        const body: unknown = await req.json().catch(() => ({}))
        const validation = updateBoothSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    error: {
                        code: "VALIDATION_ERROR",
                        message: "Invalid inputs.",
                        details: validation.error.flatten(),
                    },
                },
                { status: 400 }
            );
        }

        const latitude = validation.data.latitude === undefined
            ? booth.latitude
            : validation.data.latitude;
        const longitude = validation.data.longitude === undefined
            ? booth.longitude
            : validation.data.longitude;

        if ((latitude === null) !== (longitude === null)) {
            return NextResponse.json(
                {
                    error: {
                        code: "VALIDATION_ERROR",
                        message: "Latitude and longitude must both be provided or both be null.",
                    },
                },
                { status: 400 }
            );
        }

        const updatedBooth = await prisma.booth.update({
            where: { id },
            data: {
                ...(validation.data.name !== undefined ? { name: validation.data.name } : {}),
                ...(validation.data.branch !== undefined ? { branch: validation.data.branch } : {}),
                ...(validation.data.latitude !== undefined ? { latitude } : {}),
                ...(validation.data.longitude !== undefined ? { longitude } : {}),
                ...(validation.data.radius_meters !== undefined
                    ? { radiusMeters: validation.data.radius_meters }
                    : {}),
            },
        });

        return NextResponse.json(
            {
                message: "Booth updated successfully.",
                data: {
                    id: updatedBooth.id,
                    name: updatedBooth.name,
                    branch: updatedBooth.branch,
                    qrFilePath: updatedBooth.qrFilePath,
                    createdAt: updatedBooth.createdAt,
                    updatedAt: updatedBooth.updatedAt,
                    ...getBoothGeofenceResponse(updatedBooth),
                },
            },
            { status: 200 }
        );

    } catch (err) {
        console.error("Unexpected error on editing booth data:", err)

        return NextResponse.json(
            { message: "Internal server error." },
            { status: 500 }
        )
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getAdminSession();

        if (!session) {
            return NextResponse.json(
                {
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Admin access required."
                    }
                },
                { status: 401 }
            )
        }

        const { id } = await params;

        const booth = await prisma.booth.findUnique({
            where: {
                id: id,
            }
        })

        if (!booth) {
            return NextResponse.json(
                { message: "Booth not found." },
                { status: 404 }
            )
        }

        await prisma.$transaction(async (transaction) => {
            await transaction.queue.deleteMany({
                where: { idBooth: id },
            })
            await transaction.booth.delete({
                where: { id },
            })
        })

        return NextResponse.json(
            { message: "Booth successfully deleted." },
            { status: 200 }
        )
    } catch (err) {
        console.error("Unexpected error on deleting booth:", err);

        return NextResponse.json(
            { message: "Internal server error." },
            { status: 500 }
        )
    }
}
