import "./SellerListings.css";
import { useState } from "react";
import { useApp } from "../../context/AppContext.jsx";
import { Link } from "react-router-dom";
import { ConfirmModal } from "../../components/ui.jsx";

export default function MyListings() {

    const { listings, categories, currentUser, removeListing, toast } = useApp();

    // The listing waiting for the Seller to confirm removal (FR 3.2.6)
    const [listingToRemove, setListingToRemove] = useState(null);

    const myListings = listings.filter(
        (listing) => listing.ownerId === currentUser?.id
    );

    function getCategoryName(categoryId) {
        const category = categories.find(
            (item) => item.id === categoryId
        );

        return category ? category.name : "Unknown";
    }


    // Step 1: "Remove" only opens the confirmation modal
    function askToRemove(listingId) {
        const listing = myListings.find(
            (item) => item.id === listingId
        );

        if (!listing || listing.status === "removed") {
            return;
        }

        setListingToRemove(listing);
    }

    // Step 2: the listing is removed only after "Confirm Remove"
    async function confirmRemove() {
        const listing = listingToRemove;
        setListingToRemove(null);

        const result = await removeListing(listing.id);
        toast(result.ok ? "Listing removed successfully." : result.error, result.ok ? "success" : "error");
    }


    if (!currentUser) {
        return (
            <section className="container page">
                <h1>Login Required</h1>
                <p>Please log in to manage your listings.</p>
                <Link to="/login" className="btn btn-primary">
                    Log In
                </Link>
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
                <p>
                    Only active organization accounts can manage listings.
                </p>
            </section>
        );
    }




    return (
        <section className="container page seller-my-listings">
            <div className="page-header">
                <div>
                    <h1>My Listings</h1>
                    <p>Items your organization is selling or donating.</p>
                </div>

                <Link to="/seller/listings/new" className="btn btn-primary">
                    + Create Listing
                </Link>
            </div>


            {myListings.length === 0 ? (
                <div className="seller-empty-state">
                    <h2>No Listings Yet</h2>
                    <p>
                        You have no listings yet.
                        Start by adding your first surplus material.
                    </p>

                    <Link to="/seller/listings/new" className="btn btn-primary">
                        + Create Your First Listing
                    </Link>
                </div>
            ) : (

                <div className="table-wrap">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Category</th>
                                <th>Quantity</th>
                                <th>Type / Price</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {myListings.map((listing) => (
                                <tr key={listing.id}>
                                    <td data-label="Item">{listing.name}</td>
                                    <td data-label="Category">{getCategoryName(listing.categoryId)}</td>
                                    <td data-label="Quantity">{listing.quantity}</td>
                                    <td data-label="Type / Price">
                                        <span className={`badge badge-${listing.type}`}>
                                            {listing.type === "sale"
                                                ? "For Sale"
                                                : "For Donation"}
                                        </span>

                                        {listing.type === "sale" && (
                                            <div>SAR {listing.price}</div>
                                        )}
                                    </td>

                                    <td data-label="Status">
                                        <span className={`badge badge-${listing.status}`}>
                                            {listing.status}
                                        </span>
                                    </td>


                                    <td data-label="Actions">
                                        <div className="seller-listing-actions">
                                            <Link
                                                to={`/seller/listings/${listing.id}`}
                                                className="btn"
                                            >
                                                View
                                            </Link>


                                            {listing.status !== "removed" ? (
                                                <Link
                                                    to={`/seller/listings/${listing.id}/edit`}
                                                    className="btn"
                                                >
                                                    Edit
                                                </Link>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="btn"
                                                    disabled
                                                >
                                                    Edit
                                                </button>
                                            )}


                                            <button
                                                type="button"
                                                className="btn seller-remove-btn"
                                                onClick={() => askToRemove(listing.id)}
                                                disabled={listing.status === "removed"}
                                            >
                                                Remove
                                            </button>

                                        </div>
                                    </td>


                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {listingToRemove && (
                <ConfirmModal
                    title="Remove Listing"
                    message="Are you sure you want to remove this listing?"
                    confirmLabel="Confirm Remove"
                    cancelLabel="Cancel"
                    danger
                    onConfirm={confirmRemove}
                    onCancel={() => setListingToRemove(null)}
                >
                    <p><strong>{listingToRemove.name}</strong></p>
                </ConfirmModal>
            )}
        </section>
    );
}

