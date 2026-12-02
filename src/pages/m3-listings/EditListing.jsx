
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import ListingForm from "./ListingForm.jsx";

// Shows the server's message (for example a field that failed validation on the server).
const serverMessage = (result) => Object.values(result.fields || {})[0] || result.error;

export default function EditListing() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { listings, currentUser, updateListing, toast } = useApp();


    const listing = listings.find(
        (item) =>
            currentUser?.role === "organization" &&
            currentUser?.status === "active" &&
            item.id === id &&
            item.ownerId === currentUser.id &&
            item.status !== "removed"
    );


    async function handleEdit(data) {
        if (!listing) {
            return;
        }

        const result = await updateListing(id, data);
        if (!result.ok) {
            toast(serverMessage(result), "error");
            return;
        }
        toast("Listing updated successfully.");
        navigate("/seller/listings");
    }

    if (!listing) {
        return (
           <section className="container page seller-my-listings">
                <h1>Listing not found</h1>
                <p>You cannot edit this listing.</p>
            </section>
        );
    }

    return (
       <section className="container page seller-my-listings">
            <h1>Edit Listing</h1>
            <p>Update your surplus material information.</p>


            <ListingForm
                initialData={listing}
                onSubmit={handleEdit}
                onCancel={() => navigate("/seller/listings")}
                submitLabel="Save Changes"
            />

        </section>
    );
}
