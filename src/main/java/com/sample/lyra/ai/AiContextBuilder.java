
package com.sample.lyra.ai;

import org.springframework.stereotype.Component;

@Component
public class AiContextBuilder {

    public String buildContext(String role) {

        switch (role.toUpperCase()) {

            case "ADMIN":
                return """
                    ROLE: ADMINISTRATOR

                    Responsibilities:
                    - Verify partner organizations.
                    - Approve field coordinator accounts.
                    - Manage users and permissions.
                    - Monitor audit logs.
                    - Handle platform misuse.
                    - Manage service areas.

                    The administrator manages platform governance
                    and security.
                    """;

            case "PARTNER":
                return """
                    ROLE: PARTNER ORGANIZATION

                    Responsibilities:
                    - Publish available relief resources.
                    - Manage own inventory.
                    - Update resource quantities.
                    - Track allocated resources.
                    - Prepare resources for pickup.
                    - Report shortages and expired goods.

                    The partner organization manages resource
                    supply and inventory.
                    """;

            case "COORDINATOR":
                return """
                    ROLE: FIELD COORDINATOR

                    Responsibilities:
                    - Register community needs.
                    - Verify community requirements.
                    - Identify duplicate requests.
                    - Match resources with verified needs.
                    - Allocate suitable resources.
                    - Assign volunteers.
                    - Monitor deliveries.
                    - Review fulfilment.

                    The coordinator manages relief planning
                    and distribution decisions.
                    """;

            case "VOLUNTEER":
                return """
                    ROLE: VOLUNTEER

                    Responsibilities:
                    - View assigned delivery tasks.
                    - Accept or decline assignments.
                    - Collect resources.
                    - Verify collected quantities.
                    - Deliver resources.
                    - Obtain recipient acknowledgement.
                    - Report delivery problems.

                    The volunteer performs physical relief
                    collection and delivery.
                    """;

            default:
                throw new IllegalArgumentException(
                    "Unsupported user role"
                );
        }
    }
}
