import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import ListingForm from "./ListingForm.jsx";

import "./SellerListings.css";


// Shows the server's message (for example a field that failed validation on the server).
const serverMessage = (result) => Object.values(result.fields || {})[0] || result.error;

export default function CreateListing() {
    const navigate = useNavigate();
    const { currentUser, createListing, toast } = useApp();

    async function handleCreate(data) {
        if (!currentUser ||
            currentUser.role !== "organization" ||
            currentUser.status !== "active") {
            toast("Please log in with an active organization account.", "error");
            return;
        }

        const result = await createListing(data);
        if (!result.ok) {
            toast(serverMessage(result), "error");
            return;
        }

        toast("Listing created successfully.");
        navigate("/seller/listings");
    }

    if (!currentUser) {
        return (
            <section className="container page seller-my-listings">
                <h1>Login Required</h1>
                <p>Please log in to create a listing.</p>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigate("/login")}
                >
                    Log In
                </button>
            </section>
        );
    }

    if (
        currentUser.role !== "organization" ||
        currentUser.status !== "active"
    ) {
        return (
            <section className="container page seller-my-listings">
                <h1>Access Denied</h1>
                <p>Only active organizations can create listings.</p>
            </section>
        );
    }


    return (
       <section className="container page seller-my-listings">
            <h1>Create Listing</h1>
            <p>Describe your surplus material.</p>


            <ListingForm
                onSubmit={handleCreate}
                onCancel={() => navigate("/seller/listings")}
                submitLabel="Publish Listing"
            />

        </section>
    );
}
