import { LightningElement, wire } from 'lwc';
import { gql, graphql } from 'lightning/uiGraphQLApi';

export default class GraphqlAccounts extends LightningElement {
    @wire(graphql, {
        query: gql`
            query recentAccounts {
                uiapi {
                    query {
                        Account(first: 5) {
                            edges {
                                node {
                                    Id
                                    Name { value }
                                    Industry { value }
                                }
                            }
                        }
                    }
                }
            }
        `
    })
    results;

    get accounts() {
        const edges = this.results?.data?.uiapi?.query?.Account?.edges || [];
        return edges.map(({ node }) => ({
            id: node.Id,
            name: node.Name.value,
            industry: node.Industry.value || 'General'
        }));
    }

    get hasAccounts() {
        return this.accounts.length > 0;
    }
}
